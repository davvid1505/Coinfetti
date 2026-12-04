import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { formatGrams, gradeDescription } from '../../../../core/utils';
import { ListingFormStore } from '../../listing-form.store';
import { DESCRIPTION_MAX_LENGTH, listingFieldError } from '../../listing-form.validators';

@Component({
  selector: 'app-price-step',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './price-step.component.html',
  styleUrl: './price-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PriceStepComponent {
  private store = inject(ListingFormStore);
  protected group = this.store.form.controls.price;
  protected descriptionMax = DESCRIPTION_MAX_LENGTH;

  protected errors() {
    this.store.value();
    const { price, description } = this.group.controls;
    return {
      price: listingFieldError('price', price.errors),
      description: listingFieldError('description', description.errors),
    };
  }

  protected summary() {
    const { basics, metal, photos } = this.store.value();
    const grams = this.store.fineMetal();
    const grade = metal.grade ? gradeDescription(metal.grade) : null;
    return [
      { label: 'Nazwa', value: basics.title.trim() || '-' },
      { label: 'Rok', value: basics.year || '-' },
      { label: 'Czysty kruszec', value: grams === null ? '-' : formatGrams(grams) },
      { label: 'Stan', value: grade ? `Stan ${grade.code} · ${grade.short}` : '-' },
      { label: 'Zdjęcia', value: photos.obverse && photos.reverse ? 'awers i rewers' : 'brak' },
    ];
  }
}
