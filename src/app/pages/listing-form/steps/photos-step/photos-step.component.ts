import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ListingFormStore } from '../../listing-form.store';
import { listingFieldError } from '../../listing-form.validators';

@Component({
  selector: 'app-photos-step',
  imports: [MatIconModule],
  templateUrl: './photos-step.component.html',
  styleUrl: './photos-step.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PhotosStepComponent {
  protected store = inject(ListingFormStore);
  private group = this.store.form.controls.photos;

  protected slots() {
    const { obverse, reverse } = this.store.value().photos;
    const title = this.store.value().basics.title.trim() || 'moneta';
    return [
      { label: 'Awers', src: obverse, alt: `Awers: ${title}` },
      { label: 'Rewers', src: reverse, alt: `Rewers: ${title}` },
    ];
  }
  protected hasPhotos() {
    return this.slots().some((slot) => !!slot.src);
  }

  protected error() {
    this.store.value();
    if (this.store.imagesError()) {
      return this.store.imagesError();
    }
    const { obverse, reverse } = this.group.controls;
    if (!this.group.touched && !obverse.touched) {
      return null;
    }
    return (
      listingFieldError('photos', obverse.errors) ??
      listingFieldError('photos', reverse.errors) ??
      listingFieldError('photos', this.group.errors)
    );
  }
}
