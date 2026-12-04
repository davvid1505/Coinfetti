import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { formatGrams } from '../../../../core/utils';
import { GRADE_SCALE, METALS } from '../../../../core/constants';
import { Grade, Metal } from '../../../../core/models';
import { ListingFormStore } from '../../listing-form.store';
import { listingFieldError } from '../../listing-form.validators';

import { GradeInfoComponent } from '../../../../shared/grade-info/grade-info.component';

@Component({
  selector: 'app-metal-step',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    GradeInfoComponent,
  ],
  templateUrl: './metal-step.component.html',
  styleUrl: './metal-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetalStepComponent {
  private store = inject(ListingFormStore);
  protected group = this.store.form.controls.metal;
  protected grades = GRADE_SCALE;
  protected metals = (Object.keys(METALS) as Metal[]).map((metal) => ({
    value: metal,
    label: `${METALS[metal].name} (${METALS[metal].symbol})`,
  }));

  protected fineMetal() {
    const grams = this.store.fineMetal();
    return grams === null ? '-' : formatGrams(grams);
  }

  protected errors() {
    this.store.value();
    const { metal, purity, mass, grade } = this.group.controls;
    return {
      metal: listingFieldError('metal', metal.errors),
      purity: listingFieldError('purity', purity.errors),
      mass: listingFieldError('mass', mass.errors),
      grade: grade.touched ? listingFieldError('grade', grade.errors) : null,
    };
  }

  protected selectedGrade() {
    return this.store.value().metal.grade;
  }

  protected pickGrade(grade: Grade): void {
    this.group.controls.grade.setValue(grade);
    this.group.controls.grade.markAsTouched();
  }
}
