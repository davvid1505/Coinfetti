import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { formatDecimal, formatGrams, formatIsoDate, formatPln } from '../../../core/utils';
import { METALS } from '../../../core/constants';
import { Listing } from '../../../core/models';
import { GoldPriceStore } from '../../../core/gold-price.store';
import { collectorPremium, hasNbpValuation, metalValue } from '../bullion';

@Component({
  selector: 'app-bullion-valuation',
  templateUrl: './bullion-valuation.component.html',
  styleUrl: './bullion-valuation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BullionValuationComponent {
  listing = input.required<Listing>();

  protected goldStore = inject(GoldPriceStore);

  protected metal() {
    return METALS[this.listing().metal];
  }

  protected fineMass() {
    return formatGrams(this.listing().fineMetalG);
  }

  protected isGold() {
    return hasNbpValuation(this.listing().metal);
  }

  protected valuation() {
    const price = this.goldStore.price();
    if (!price) {
      return null;
    }
    const value = metalValue(this.listing().fineMetalG, price.pricePerGram);
    return {
      rate: `${formatDecimal(price.pricePerGram)} zł/g`,
      value: formatPln(value),
      premium: formatPln(collectorPremium(this.listing().price, value)),
      date: formatIsoDate(price.date),
    };
  }
}
