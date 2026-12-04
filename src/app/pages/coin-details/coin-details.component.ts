import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnChanges,
  viewChild,
} from '@angular/core';
import { formatGrams, formatPln, gradeDescription, metalAndPurity } from '../../core/utils';
import { METALS } from '../../core/constants';
import { RouterLink } from '@angular/router';
import { GradeInfoComponent } from '../../shared/grade-info/grade-info.component';
import { BullionValuationComponent } from './bullion-valuation/bullion-valuation.component';
import { CoinDetailsStore } from './coin-details.store';
import { CoinGalleryComponent } from './coin-gallery/coin-gallery.component';
import { OfferFormComponent } from './offer-form/offer-form.component';

@Component({
  selector: 'app-coin-details',
  imports: [
    RouterLink,
    BullionValuationComponent,
    CoinGalleryComponent,
    OfferFormComponent,
    GradeInfoComponent,
  ],
  providers: [CoinDetailsStore],
  templateUrl: './coin-details.component.html',
  styleUrl: './coin-details.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoinDetailsComponent implements OnChanges {
  id = input<string | null>(null);

  protected store = inject(CoinDetailsStore);
  private offerForm = viewChild(OfferFormComponent);

  ngOnChanges() {
    this.store.load(this.id());
  }

  protected view() {
    const listing = this.store.listing();
    if (!listing) {
      return null;
    }

    let status = null;
    if (listing.status === 'SOLD') {
      status = 'Sprzedana';
    }
    if (listing.status === 'HIDDEN') {
      status = 'Ukryta przez moderację';
    }

    const grade = gradeDescription(listing.grade);
    return {
      listing: listing,
      metal: METALS[listing.metal],
      metalAndPurity: metalAndPurity(listing),
      grade: grade,
      gradeChip: `Stan ${grade.code} · ${grade.short}`,
      gradeFull: `${grade.code} · ${grade.short} (${grade.intl})`,
      price: formatPln(listing.price),
      mass: formatGrams(listing.massG),
      status: status,
    };
  }

  protected startOffer() {
    this.offerForm()?.focusAmount();
  }
}
