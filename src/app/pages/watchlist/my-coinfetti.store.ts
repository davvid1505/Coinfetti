import { inject, Injectable, signal } from '@angular/core';
import { formatIsoDate, formatPln, metalAndPurity } from '../../core/utils';
import { ApiService, httpErrorOf } from '../../core/api.service';
import { Listing, OfferWithListing } from '../../core/models';
import { LISTING_STATUSES, OFFER_STATUSES, StatusInfo } from '../../core/constants';
import { WatchlistStore } from '../../core/watchlist.store';

export interface CoinRowView {
  key: string;
  listing: Listing;
  meta: string;
  status: StatusInfo;
  price: string;
  removable: boolean;
}

export function watchedRow(listing: Listing): CoinRowView {
  return {
    key: listing.id,
    listing,
    meta: [listing.country, metalAndPurity(listing), `Stan ${listing.grade}`].join(' · '),
    status: { label: 'Obserwujesz', chip: 'surface' },
    price: formatPln(listing.price),
    removable: true,
  };
}

export function offerRow(offer: OfferWithListing): CoinRowView {
  const status = OFFER_STATUSES[offer.status];
  let label = status.label;
  if (offer.status === 'COUNTERED' && offer.counterAmount !== undefined) {
    label = `${status.label}: ${formatPln(offer.counterAmount)}`;
  }
  return {
    key: offer.id,
    listing: offer.listing,
    meta: `Twoja oferta: ${formatPln(offer.amount)}`,
    status: { ...status, label },
    price: formatPln(offer.listing.price),
    removable: false,
  };
}

export function ownListingRow(listing: Listing): CoinRowView {
  return {
    key: listing.id,
    listing,
    meta: `Wystawiona ${formatIsoDate(listing.createdAt.slice(0, 10))}`,
    status: LISTING_STATUSES[listing.status],
    price: formatPln(listing.price),
    removable: false,
  };
}

@Injectable()
export class MyCoinfettiStore {
  private watchlist = inject(WatchlistStore);
  private api = inject(ApiService);

  private myOffers = signal<OfferWithListing[]>([]);
  private myListings = signal<Listing[]>([]);
  private offersLoading = signal(false);
  private listingsLoading = signal(false);
  private offersFailed = signal(false);
  private listingsFailed = signal(false);

  message = signal<string | null>(null);

  constructor() {
    this.reload();
  }

  watched() {
    return this.watchlist
      .items()
      .filter((item) => this.watchlist.isWatched(item.listingId))
      .map((item) => watchedRow(item.listing));
  }

  offers() {
    return this.myOffers().map(offerRow);
  }

  mine() {
    return this.myListings().map(ownListingRow);
  }

  loading() {
    return {
      obserwowane: this.watchlist.isLoading(),
      oferty: this.offersLoading(),
      wystawione: this.listingsLoading(),
    };
  }

  failed() {
    return {
      obserwowane: this.watchlist.hasError(),
      oferty: this.offersFailed(),
      wystawione: this.listingsFailed(),
    };
  }

  reload() {
    this.watchlist.reload();
    this.loadOffers();
    this.loadListings();
  }

  async unwatch(row: CoinRowView) {
    this.message.set(null);
    try {
      await this.watchlist.toggle(row.listing.id);
      this.message.set(`Usunięto „${row.listing.title}” z obserwowanych.`);
    } catch (error) {
      let code = '';
      const status = httpErrorOf(error)?.status;
      if (status) {
        code = ` (${status})`;
      }
      this.message.set(`Nie udało się usunąć${code}. Spróbuj ponownie.`);
    }
  }

  private async loadOffers() {
    this.offersLoading.set(true);
    this.offersFailed.set(false);
    try {
      this.myOffers.set(await this.api.getMyOffers());
    } catch {
      this.offersFailed.set(true);
    }
    this.offersLoading.set(false);
  }

  private async loadListings() {
    this.listingsLoading.set(true);
    this.listingsFailed.set(false);
    try {
      this.myListings.set(await this.api.getMyListings());
    } catch {
      this.listingsFailed.set(true);
    }
    this.listingsLoading.set(false);
  }
}
