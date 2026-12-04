import { inject, Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { Listing, ListingQuery } from './models';
import { serializeCatalogQuery } from './utils';

const PAGE_SIZE = 12;

@Injectable({ providedIn: 'root' })
export class ListingsStore {
  private api = inject(ApiService);
  private cache: Record<string, Listing> = {};
  private requestNumber = 0;

  query = signal<ListingQuery>({});
  items = signal<Listing[]>([]);
  total = signal(0);
  isLoading = signal(false);
  hasError = signal(false);

  constructor() {
    this.load();
  }

  page() {
    return this.query().page ?? 1;
  }

  pageCount() {
    return Math.max(1, Math.ceil(this.total() / PAGE_SIZE));
  }

  isEmpty() {
    return !this.isLoading() && !this.hasError() && this.items().length === 0;
  }

  setQuery(query: ListingQuery) {
    if (serializeCatalogQuery(query) === serializeCatalogQuery(this.query())) {
      return;
    }
    this.query.set(query);
    this.items.set([]);
    this.total.set(0);
    this.load();
  }

  reload() {
    this.load();
  }

  async listing(id: string) {
    if (this.cache[id]) {
      return this.cache[id];
    }
    const listing = await this.api.getListing(id);
    this.cache[id] = listing;
    return listing;
  }

  changed(listing: Listing) {
    this.cache[listing.id] = listing;
    this.load();
  }

  removed(id: string) {
    delete this.cache[id];
    this.load();
  }

  private async load() {
    this.requestNumber++;
    const myNumber = this.requestNumber;
    this.isLoading.set(true);
    this.hasError.set(false);

    try {
      const result = await this.api.getListings({ ...this.query(), size: PAGE_SIZE });
      if (myNumber !== this.requestNumber) {
        return;
      }
      for (const listing of result.items) {
        this.cache[listing.id] = listing;
      }
      this.items.set(result.items);
      this.total.set(result.total);
    } catch {
      if (myNumber !== this.requestNumber) {
        return;
      }
      this.items.set([]);
      this.total.set(0);
      this.hasError.set(true);
    }
    this.isLoading.set(false);
  }
}
