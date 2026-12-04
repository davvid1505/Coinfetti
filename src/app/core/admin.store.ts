import { inject, Injectable, signal } from '@angular/core';
import { ApiService, httpErrorOf } from './api.service';
import { ListingsStore } from './listings.store';
import { AdminStats, Listing, ListingStatus } from './models';

export type StatusFilter = 'ALL' | ListingStatus;

export interface AdminFilter {
  query: string;
  status: StatusFilter;
}

export function matchesAdminFilter(listing: Listing, filter: AdminFilter) {
  if (filter.status !== 'ALL' && listing.status !== filter.status) {
    return false;
  }
  const text = filter.query.trim().toLocaleLowerCase('pl');
  const title = listing.title.toLocaleLowerCase('pl');
  const seller = listing.sellerId.toLocaleLowerCase('pl');
  return title.includes(text) || seller.includes(text);
}

@Injectable()
export class AdminStore {
  private api = inject(ApiService);
  private catalog = inject(ListingsStore);

  listings = signal<Listing[]>([]);
  stats = signal<AdminStats | null>(null);
  isLoading = signal(false);
  hasError = signal(false);
  filter = signal<AdminFilter>({ query: '', status: 'ALL' });
  pendingId = signal<string | null>(null);
  message = signal<string | null>(null);

  constructor() {
    this.reload();
  }

  async reload() {
    this.isLoading.set(true);
    this.hasError.set(false);
    try {
      this.listings.set(await this.api.getAdminListings());
      this.stats.set(await this.api.getAdminStats());
    } catch {
      this.hasError.set(true);
    }
    this.isLoading.set(false);
  }

  setQuery(query: string) {
    this.filter.set({ query: query, status: this.filter().status });
  }

  setStatusFilter(status: StatusFilter) {
    this.filter.set({ query: this.filter().query, status: status });
  }

  async toggleHidden(listing: Listing) {
    if (this.pendingId()) {
      return;
    }
    this.pendingId.set(listing.id);
    this.message.set(null);

    let status: ListingStatus = 'HIDDEN';
    if (listing.status === 'HIDDEN') {
      status = 'ACTIVE';
    }

    try {
      const updated = await this.api.setListingStatus(listing.id, status);
      this.listings.set(this.listings().map((item) => (item.id === updated.id ? updated : item)));
      this.catalog.changed(updated);
      this.stats.set(await this.api.getAdminStats());
      if (status === 'HIDDEN') {
        this.message.set(`Ukryto „${listing.title}”.`);
      } else {
        this.message.set(`Przywrócono „${listing.title}”.`);
      }
    } catch (error) {
      this.showError(listing, error);
    }
    this.pendingId.set(null);
  }

  async remove(listing: Listing) {
    if (this.pendingId()) {
      return;
    }
    this.pendingId.set(listing.id);
    this.message.set(null);

    try {
      await this.api.deleteListing(listing.id);
      this.listings.set(this.listings().filter((item) => item.id !== listing.id));
      this.catalog.removed(listing.id);
      this.stats.set(await this.api.getAdminStats());
      this.message.set(`Usunięto „${listing.title}”.`);
    } catch (error) {
      this.showError(listing, error);
    }
    this.pendingId.set(null);
  }

  private showError(listing: Listing, error: unknown) {
    let code = '';
    const status = httpErrorOf(error)?.status;
    if (status) {
      code = ` (${status})`;
    }
    this.message.set(`Nie udało się zmienić „${listing.title}”${code}. Spróbuj ponownie.`);
  }
}
