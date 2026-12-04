import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  Injector,
  untracked,
  viewChild,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { listingPath } from '../../../core/utils';
import { ListingFormStore, STEPS } from '../listing-form.store';
import { ListingPreviewComponent } from '../listing-preview/listing-preview.component';
import { BasicsStepComponent } from '../steps/basics-step/basics-step.component';
import { MetalStepComponent } from '../steps/metal-step/metal-step.component';
import { PhotosStepComponent } from '../steps/photos-step/photos-step.component';
import { PriceStepComponent } from '../steps/price-step/price-step.component';

const FIRST_INVALID = '[formcontrolname].ng-invalid, [data-step-focus]';

@Component({
  selector: 'app-listing-form-panel',
  imports: [
    ReactiveFormsModule,
    MatIconModule,
    RouterLink,
    BasicsStepComponent,
    MetalStepComponent,
    PhotosStepComponent,
    PriceStepComponent,
    ListingPreviewComponent,
  ],
  providers: [ListingFormStore],
  templateUrl: './listing-form-panel.component.html',
  styleUrl: './listing-form-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListingFormPanelComponent {
  protected store = inject(ListingFormStore);
  protected steps = STEPS;
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  private injector = inject(Injector);
  private stepHeading = viewChild<ElementRef<HTMLElement>>('stepHeading');

  constructor() {
    let firstRun = true;
    effect(() => {
      this.store.step();
      if (firstRun) {
        firstRun = false;
        return;
      }
      untracked(() => this.afterRender(() => this.stepHeading()?.nativeElement.focus()));
    });
  }

  protected created() {
    return this.store.createdListing();
  }

  protected sending() {
    return this.store.sending();
  }

  protected failure() {
    return this.store.errorMessage();
  }

  protected goTo(index: number) {
    this.store.goTo(index);
  }

  protected async next() {
    const ok = await this.store.next();
    if (!ok && !this.store.errorMessage()) {
      this.afterRender(() => {
        this.host.nativeElement.querySelector<HTMLElement>(FIRST_INVALID)?.focus();
      });
    }
  }

  protected listingPath(id: string) {
    return listingPath(id);
  }

  private afterRender(action: () => void) {
    afterNextRender(action, { injector: this.injector });
  }
}
