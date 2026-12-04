import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { formatGrams, formatPln, gradeDescription, parseDecimal } from '../../../core/utils';
import { ListingFormStore } from '../listing-form.store';

@Component({
  selector: 'app-listing-preview',
  templateUrl: './listing-preview.component.html',
  styleUrl: './listing-preview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListingPreviewComponent {
  private store = inject(ListingFormStore);

  protected preview() {
    const { basics, metal, photos, price } = this.store.value();
    const grams = this.store.fineMetal();
    const grade = metal.grade ? gradeDescription(metal.grade) : null;
    const priceValue = parseDecimal(price.price);
    return {
      image: photos.obverse || null,
      title: basics.title.trim() || 'Nazwa monety',
      meta: [basics.year || 'rok', grams === null ? 'masa kruszcu' : formatGrams(grams)].join(
        ' · ',
      ),
      grade: grade ? `Stan ${grade.code} · ${grade.short}` : null,
      price: priceValue ? formatPln(priceValue) : null,
    };
  }
}
