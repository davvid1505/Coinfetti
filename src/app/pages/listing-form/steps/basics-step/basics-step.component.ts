import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { COUNTRIES } from '../../../../core/constants';
import { ListingFormStore } from '../../listing-form.store';
import { listingFieldError } from '../../listing-form.validators';

@Component({
  selector: 'app-basics-step',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  templateUrl: './basics-step.component.html',
  styleUrl: './basics-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BasicsStepComponent {
  private store = inject(ListingFormStore);
  protected group = this.store.form.controls.basics;
  protected countries = COUNTRIES;

  protected errors() {
    this.store.value();
    const { title, country, year, denomination } = this.group.controls;
    return {
      title: listingFieldError('title', title.errors),
      country: listingFieldError('country', country.errors),
      year: listingFieldError('year', year.errors),
      denomination: listingFieldError('denomination', denomination.errors),
    };
  }
}
