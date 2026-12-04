import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { formatDecimal, formatIsoDate } from '../../core/utils';
import { GoldPrice } from '../../core/models';
import { GoldPriceStore } from '../../core/gold-price.store';

export type GoldTickerVariant = 'pill' | 'card';

@Component({
  selector: 'app-gold-ticker',
  templateUrl: './gold-ticker.component.html',
  styleUrl: './gold-ticker.component.scss',
  encapsulation: ViewEncapsulation.ShadowDom,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldTickerComponent {
  variant = input<GoldTickerVariant>('pill');
  priceUpdated = output<GoldPrice>({ alias: 'price-updated' });

  protected store = inject(GoldPriceStore);

  constructor() {
    effect(() => {
      const price = this.store.price();
      if (price) {
        this.priceUpdated.emit(price);
      }
    });
  }

  protected isCard() {
    return this.variant() === 'card';
  }

  protected value() {
    const price = this.store.price();
    return price ? formatDecimal(price.pricePerGram) : null;
  }

  protected date() {
    const price = this.store.price();
    return price ? formatIsoDate(price.date) : null;
  }
}
