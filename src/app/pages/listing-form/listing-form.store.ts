import { HttpErrorResponse } from '@angular/common/http';
import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';
import { ApiService, httpErrorOf } from '../../core/api.service';
import { ListingsStore } from '../../core/listings.store';
import { fineMetalGrams, parseDecimal } from '../../core/utils';
import { Grade, Listing, Metal, NewListing, ValidationErrors } from '../../core/models';
import { ListingDraftStorage, ListingFormValue } from './listing-draft';
import {
  DENOMINATION_MAX_LENGTH,
  DESCRIPTION_MAX_LENGTH,
  distinctImagesValidator,
  MAX_MASS_G,
  MAX_PRICE,
  MAX_PURITY,
  positiveDecimalValidator,
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
  yearValidator,
} from './listing-form.validators';

export type StepId = keyof ListingFormValue;

export interface StepInfo {
  id: StepId;
  label: string;
  title: string;
}

export const STEPS: readonly StepInfo[] = [
  { id: 'basics', label: 'Podstawy', title: '1. Podstawowe informacje' },
  { id: 'metal', label: 'Metal i stan', title: '2. Metal i stan zachowania' },
  { id: 'photos', label: 'Zdjęcia', title: '3. Zdjęcia' },
  { id: 'price', label: 'Cena', title: '4. Cena i podsumowanie' },
];

const DRAFT_DEBOUNCE_MS = 300;
const PURITY_FRACTION_DIGITS = 1;
const MASS_FRACTION_DIGITS = 3;

const SERVER_FIELDS: Record<string, [StepId, string]> = {
  title: ['basics', 'title'],
  country: ['basics', 'country'],
  year: ['basics', 'year'],
  denomination: ['basics', 'denomination'],
  metal: ['metal', 'metal'],
  purity: ['metal', 'purity'],
  massG: ['metal', 'mass'],
  grade: ['metal', 'grade'],
  images: ['photos', 'obverse'],
  price: ['price', 'price'],
  description: ['price', 'description'],
};

@Injectable()
export class ListingFormStore {
  private fb = inject(NonNullableFormBuilder);
  private api = inject(ApiService);
  private listings = inject(ListingsStore);
  private drafts = inject(ListingDraftStorage);
  private owner = inject(AuthService).user()?.username ?? 'guest';
  private saveTimer: ReturnType<typeof setTimeout> | undefined;

  form = this.fb.group({
    basics: this.fb.group({
      title: [
        '',
        [
          Validators.required,
          Validators.minLength(TITLE_MIN_LENGTH),
          Validators.maxLength(TITLE_MAX_LENGTH),
        ],
      ],
      country: ['', Validators.required],
      year: ['', [Validators.required, yearValidator()]],
      denomination: ['', [Validators.required, Validators.maxLength(DENOMINATION_MAX_LENGTH)]],
    }),
    metal: this.fb.group({
      metal: ['AU' as Metal, Validators.required],
      purity: [
        '',
        [Validators.required, positiveDecimalValidator(MAX_PURITY, PURITY_FRACTION_DIGITS)],
      ],
      mass: ['', [Validators.required, positiveDecimalValidator(MAX_MASS_G, MASS_FRACTION_DIGITS)]],
      grade: [null as Grade | null, Validators.required],
    }),
    photos: this.fb.group(
      { obverse: ['', Validators.required], reverse: ['', Validators.required] },
      { validators: distinctImagesValidator },
    ),
    price: this.fb.group({
      price: ['', [Validators.required, positiveDecimalValidator(MAX_PRICE)]],
      description: ['', Validators.maxLength(DESCRIPTION_MAX_LENGTH)],
    }),
  });

  private emptyValue = JSON.stringify(this.form.getRawValue());

  value = signal(this.form.getRawValue());
  step = signal(0);
  draftRestored = signal(false);
  imagesLoading = signal(false);
  imagesError = signal<string | null>(null);
  sending = signal(false);
  errorMessage = signal<string | null>(null);
  createdListing = signal<Listing | null>(null);

  constructor() {
    this.restoreDraft();
    this.value.set(this.form.getRawValue());

    const events = this.form.events.subscribe(() => this.value.set(this.form.getRawValue()));
    const changes = this.form.valueChanges.subscribe(() => {
      clearTimeout(this.saveTimer);
      this.saveTimer = setTimeout(() => this.saveDraft(), DRAFT_DEBOUNCE_MS);
    });

    inject(DestroyRef).onDestroy(() => {
      events.unsubscribe();
      changes.unsubscribe();
      clearTimeout(this.saveTimer);
    });
  }

  currentStep() {
    return STEPS[this.step()];
  }

  isLastStep() {
    return this.step() === STEPS.length - 1;
  }

  fineMetal() {
    const metal = this.value().metal;
    const purity = parseDecimal(metal.purity, PURITY_FRACTION_DIGITS);
    const mass = parseDecimal(metal.mass, MASS_FRACTION_DIGITS);
    if (!purity || !mass || purity > MAX_PURITY) {
      return null;
    }
    return fineMetalGrams(mass, purity);
  }

  completed() {
    this.value();
    return STEPS.map((step) => this.form.controls[step.id].valid);
  }

  canOpen(index: number) {
    const completed = this.completed();
    for (let i = 0; i < index; i++) {
      if (!completed[i]) {
        return false;
      }
    }
    return true;
  }

  goTo(index: number) {
    if (index >= 0 && index < STEPS.length && this.canOpen(index)) {
      this.step.set(index);
      this.saveDraft();
    }
  }

  back() {
    this.goTo(this.step() - 1);
  }

  async next() {
    const group = this.form.controls[this.currentStep().id];
    group.markAllAsTouched();
    if (group.invalid) {
      return false;
    }
    if (this.isLastStep()) {
      return this.submit();
    }
    this.goTo(this.step() + 1);
    return true;
  }

  async rollImages() {
    this.imagesLoading.set(true);
    this.imagesError.set(null);
    try {
      const images = await this.api.getDemoImages();
      this.form.controls.photos.setValue(images);
      this.form.controls.photos.markAllAsTouched();
    } catch {
      this.imagesError.set('Nie udało się wylosować zdjęć. Spróbuj ponownie.');
    }
    this.imagesLoading.set(false);
  }

  startOver() {
    this.form.reset();
    this.step.set(0);
    this.createdListing.set(null);
    this.errorMessage.set(null);
    this.draftRestored.set(false);
    this.drafts.clear(this.owner);
  }

  private async submit() {
    if (this.form.invalid) {
      this.goTo(this.completed().indexOf(false));
      return false;
    }
    this.sending.set(true);
    this.errorMessage.set(null);

    try {
      const listing = await this.api.addListing(this.payload());
      this.listings.changed(listing);
      this.drafts.clear(this.owner);
      this.draftRestored.set(false);
      this.createdListing.set(listing);
      this.sending.set(false);
      return true;
    } catch (error) {
      this.handleSubmitError(httpErrorOf(error));
      this.sending.set(false);
      return false;
    }
  }

  private payload(): NewListing {
    const { basics, metal, photos, price } = this.form.getRawValue();
    return {
      title: basics.title.trim(),
      country: basics.country,
      year: Number(basics.year),
      denomination: basics.denomination.trim(),
      metal: metal.metal,
      purity: parseDecimal(metal.purity, PURITY_FRACTION_DIGITS) ?? 0,
      massG: parseDecimal(metal.mass, MASS_FRACTION_DIGITS) ?? 0,
      grade: metal.grade ?? 'I',
      images: { obverse: photos.obverse, reverse: photos.reverse },
      price: parseDecimal(price.price) ?? 0,
      description: price.description.trim(),
    };
  }

  private handleSubmitError(error: HttpErrorResponse | null) {
    if (error?.status === 400) {
      this.errorMessage.set('Popraw zaznaczone pola.');
      this.applyServerErrors(error.error as ValidationErrors);
      return;
    }
    let code = '';
    if (error?.status) {
      code = ` (${error.status})`;
    }
    this.errorMessage.set(`Nie udało się opublikować oferty${code}. Spróbuj ponownie.`);
  }

  private applyServerErrors(errors: ValidationErrors) {
    let firstStep = STEPS.length;
    for (const field in errors) {
      const target = SERVER_FIELDS[field];
      if (!target) {
        continue;
      }
      const group: AbstractControl = this.form.controls[target[0]];
      const control = group.get(target[1]);
      control?.setErrors({ server: errors[field] });
      control?.markAsTouched();
      const index = STEPS.findIndex((step) => step.id === target[0]);
      firstStep = Math.min(firstStep, index);
    }
    if (firstStep < STEPS.length) {
      this.step.set(firstStep);
    }
  }

  private restoreDraft() {
    const draft = this.drafts.load(this.owner);
    if (!draft) {
      return;
    }
    this.form.setValue(draft.value);
    this.value.set(this.form.getRawValue());
    this.draftRestored.set(true);
    for (let index = draft.step; index > 0; index--) {
      if (this.canOpen(index)) {
        this.step.set(index);
        break;
      }
    }
  }

  private saveDraft() {
    if (this.createdListing()) {
      return;
    }
    const value = this.form.getRawValue();
    if (JSON.stringify(value) === this.emptyValue) {
      this.drafts.clear(this.owner);
      return;
    }
    this.drafts.save(this.owner, { step: this.step(), value: value });
  }
}
