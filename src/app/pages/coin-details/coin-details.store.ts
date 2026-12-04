import { inject, Injectable, signal } from '@angular/core';
import { httpErrorOf } from '../../core/api.service';
import { ListingsStore } from '../../core/listings.store';
import { Listing } from '../../core/models';
import { WatchlistStore } from '../../core/watchlist.store';

@Injectable()
export class CoinDetailsStore {
  private listings = inject(ListingsStore);
  private watchlist = inject(WatchlistStore);

  listingId = signal<string | null>(null);
  listing = signal<Listing | null>(null);
  loadError = signal<'not-found' | 'failed' | null>(null);
  watchMessage = signal<string | null>(null);

  async load(id: string | null) {
    this.listingId.set(id);
    this.listing.set(null);
    this.loadError.set(null);
    this.watchMessage.set(null);
    if (!id) {
      return;
    }

    try {
      const listing = await this.listings.listing(id);
      if (id === this.listingId()) {
        this.listing.set(listing);
      }
    } catch (error) {
      if (id !== this.listingId()) {
        return;
      }
      if (httpErrorOf(error)?.status === 404) {
        this.loadError.set('not-found');
      } else {
        this.loadError.set('failed');
      }
    }
  }

  reload() {
    this.load(this.listingId());
  }

  canOffer() {
    return this.listing()?.status === 'ACTIVE';
  }

  watched() {
    const id = this.listingId();
    return id !== null && this.watchlist.isWatched(id);
  }

  watchPending() {
    const id = this.listingId();
    return id !== null && this.watchlist.isPending(id);
  }

  async toggleWatch() {
    const id = this.listingId();
    if (!id || this.watchPending()) {
      return;
    }
    this.watchMessage.set(null);

    try {
      const result = await this.watchlist.toggle(id);
      if (result === 'watched') {
        this.watchMessage.set('Dodano do obserwowanych.');
      }
      if (result === 'unwatched') {
        this.watchMessage.set('Usunięto z obserwowanych.');
      }
    } catch (error) {
      this.watchMessage.set(watchErrorMessage(httpErrorOf(error)?.status));
    }
  }
}

function watchErrorMessage(status: number | undefined) {
  if (status === 401) {
    return 'Zaloguj się, żeby obserwować monety.';
  }
  if (status === 403) {
    return 'Twoje konto nie może obserwować monet.';
  }
  if (status) {
    return `Nie udało się zapisać (${status}). Spróbuj ponownie.`;
  }
  return 'Nie udało się zapisać. Spróbuj ponownie.';
}
