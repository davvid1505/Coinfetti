import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import {
  GoldPrice,
  Listing,
  ListingPage,
  ListingQuery,
  ListingStatus,
  NewListing,
  NewOffer,
  Offer,
  OfferWithListing,
  WatchlistEntry,
  WatchlistItem,
} from './models';
import { adminStats, fineMetalGrams, randomCoinImages } from './utils';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  async getListings(query: ListingQuery): Promise<ListingPage> {
    const where: Record<string, unknown> = { status: { eq: 'ACTIVE' } };
    if (query.metal) {
      where['metal'] = { eq: query.metal };
    }
    if (query.country) {
      where['country'] = { eq: query.country };
    }
    if (query.grade) {
      where['grade'] = { eq: query.grade };
    }
    if (query.yearFrom !== undefined || query.yearTo !== undefined) {
      where['year'] = { gte: query.yearFrom, lte: query.yearTo };
    }

    const text = query.q?.trim();
    if (text) {
      const or: unknown[] = [
        { title: { contains: text } },
        { country: { contains: text } },
        { denomination: { contains: text } },
      ];
      if (Number.isInteger(Number(text))) {
        or.push({ year: { eq: Number(text) } });
      }
      where['or'] = or;
    }

    let sort = '-createdAt';
    if (query.sort === 'price-asc') {
      sort = 'price';
    } else if (query.sort === 'price-desc') {
      sort = '-price';
    } else if (query.sort === 'year-asc') {
      sort = 'year';
    } else if (query.sort === 'year-desc') {
      sort = '-year';
    }

    const page = query.page ?? 1;
    const size = query.size ?? 12;
    const params = { _where: JSON.stringify(where), _sort: sort, _page: page, _per_page: size };
    const result = await firstValueFrom(
      this.http.get<{ data: Listing[]; items: number; pages: number }>('api/listings', { params }),
    );

    let items = result.data;
    if (page > result.pages) {
      items = [];
    }
    return { items: items, total: result.items, page: page, size: size };
  }

  async getListing(id: string) {
    const listing = await firstValueFrom(
      this.http.get<Listing>('api/listings/' + encodeURIComponent(id)),
    );
    if (listing.status === 'HIDDEN') {
      if (!this.auth.isAdmin() && listing.sellerId !== this.username()) {
        throw new HttpErrorResponse({ status: 404 });
      }
    }
    return listing;
  }

  addListing(listing: NewListing) {
    const body = {
      ...listing,
      fineMetalG: fineMetalGrams(listing.massG, listing.purity),
      sellerId: this.username(),
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };
    return firstValueFrom(this.http.post<Listing>('api/listings', body));
  }

  getMyListings() {
    const params = { sellerId: this.username(), _sort: '-createdAt' };
    return firstValueFrom(this.http.get<Listing[]>('api/listings', { params }));
  }

  async getDemoImages() {
    return randomCoinImages();
  }

  async sendOffer(listingId: string, offer: NewOffer) {
    const listing = await this.getListing(listingId);
    if (listing.sellerId === this.username()) {
      const message = 'Nie możesz złożyć oferty na własną monetę.';
      throw new HttpErrorResponse({ status: 409, error: { message: message } });
    }
    if (listing.status !== 'ACTIVE') {
      const message = 'Ta moneta nie jest już dostępna.';
      throw new HttpErrorResponse({ status: 409, error: { message: message } });
    }

    const body = {
      ...offer,
      listingId: listingId,
      buyerId: this.username(),
      status: 'PENDING',
      createdAt: new Date().toISOString(),
    };
    return firstValueFrom(this.http.post<Offer>('api/offers', body));
  }

  async getMyOffers() {
    const params = { buyerId: this.username(), _sort: '-createdAt', _embed: 'listing' };
    const offers = await firstValueFrom(
      this.http.get<OfferWithListing[]>('api/offers', { params }),
    );
    return offers.filter((offer) => offer.listing);
  }

  async getWatchlist() {
    const params = { userId: this.username(), _embed: 'listing' };
    const items = await firstValueFrom(this.http.get<WatchlistItem[]>('api/watchlist', { params }));
    return items.filter((item) => item.listing);
  }

  async addToWatchlist(listingId: string) {
    const existing = await this.findWatchlistEntries(listingId);
    if (existing.length > 0) {
      return;
    }
    const body = {
      userId: this.username(),
      listingId: listingId,
      addedAt: new Date().toISOString(),
    };
    await firstValueFrom(this.http.post('api/watchlist', body));
  }

  async removeFromWatchlist(listingId: string) {
    const existing = await this.findWatchlistEntries(listingId);
    for (const entry of existing) {
      await firstValueFrom(this.http.delete('api/watchlist/' + encodeURIComponent(entry.id)));
    }
  }

  private findWatchlistEntries(listingId: string) {
    const params = { userId: this.username(), listingId: listingId };
    return firstValueFrom(this.http.get<WatchlistEntry[]>('api/watchlist', { params }));
  }

  getAdminListings() {
    const params = { _sort: '-createdAt' };
    return firstValueFrom(this.http.get<Listing[]>('api/listings', { params }));
  }

  async getAdminStats() {
    const listings = await this.getAdminListings();
    return adminStats(listings);
  }

  setListingStatus(id: string, status: ListingStatus) {
    const url = 'api/listings/' + encodeURIComponent(id);
    return firstValueFrom(this.http.patch<Listing>(url, { status: status }));
  }

  async deleteListing(id: string) {
    const url =
      'api/listings/' + encodeURIComponent(id) + '?_dependent=offers&_dependent=watchlist';
    await firstValueFrom(this.http.delete(url));
  }

  async getGoldPrice(): Promise<GoldPrice> {
    const url = environment.nbpApiUrl + '/cenyzlota?format=json';
    const rows = await firstValueFrom(this.http.get<{ data: string; cena: number }[]>(url));
    const last = rows[rows.length - 1];
    if (!last || !(last.cena > 0)) {
      throw new Error('Zła odpowiedź z NBP');
    }
    return { date: last.data, pricePerGram: last.cena };
  }

  private username() {
    return this.auth.user()?.username ?? '';
  }
}

export function httpErrorOf(error: unknown) {
  if (error instanceof HttpErrorResponse) {
    return error;
  }
  return null;
}

export function serverMessage(error: HttpErrorResponse) {
  const message: unknown = error.error?.message;
  if (typeof message === 'string' && message) {
    return message;
  }
  return null;
}
