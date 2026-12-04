import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnChanges,
  output,
  signal,
} from '@angular/core';
import { ListingsStore } from '../../core/listings.store';
import { Listing } from '../../core/models';
import { CoinCardVariant, CoinCardComponent } from '../coin-card/coin-card.component';

@Component({
  selector: 'app-coin-card-widget',
  imports: [CoinCardComponent],
  templateUrl: './coin-card-widget.component.html',
  styleUrl: './coin-card-widget.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoinCardWidgetComponent implements OnChanges {
  private store = inject(ListingsStore);

  listingId = input('');
  variant = input<CoinCardVariant>('full');
  watched = input(false, { transform: booleanAttribute });
  coinOpen = output<{ listingId: string }>({ alias: 'coin-open' });
  coinWatched = output<{ listingId: string; watched: boolean }>({ alias: 'coin-watched' });

  protected listing = signal<Listing | null>(null);
  protected hasError = signal(false);
  private loadedId = '';

  ngOnChanges() {
    if (this.listingId() !== this.loadedId) {
      this.loadedId = this.listingId();
      this.load(this.loadedId);
    }
  }

  private async load(id: string) {
    this.listing.set(null);
    this.hasError.set(false);
    if (!id) {
      return;
    }
    try {
      const listing = await this.store.listing(id);
      if (id === this.loadedId) {
        this.listing.set(listing);
      }
    } catch {
      if (id === this.loadedId) {
        this.hasError.set(true);
      }
    }
  }
}
