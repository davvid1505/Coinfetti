export type Metal = 'AU' | 'AG' | 'CU';
export type Grade = 'I' | 'II' | 'III' | 'IV' | 'V' | 'L';
export type ListingStatus = 'ACTIVE' | 'HIDDEN' | 'SOLD';
export type ListingSort = 'newest' | 'price-asc' | 'price-desc' | 'year-asc' | 'year-desc';
export type OfferStatus = 'PENDING' | 'COUNTERED' | 'ACCEPTED' | 'REJECTED';

export interface CoinImages {
  obverse: string;
  reverse: string;
}

export interface NewListing {
  title: string;
  country: string;
  year: number;
  denomination: string;
  metal: Metal;
  purity: number;
  massG: number;
  grade: Grade;
  price: number;
  description: string;
  images: CoinImages;
}

export interface Listing extends NewListing {
  id: string;
  fineMetalG: number;
  sellerId: string;
  status: ListingStatus;
  createdAt: string;
}

export interface ListingPage {
  items: Listing[];
  total: number;
  page: number;
  size: number;
}

export interface ListingQuery {
  q?: string;
  metal?: Metal;
  country?: string;
  yearFrom?: number;
  yearTo?: number;
  grade?: Grade;
  sort?: ListingSort;
  page?: number;
  size?: number;
}

export interface NewOffer {
  amount: number;
  message: string;
}

export interface Offer extends NewOffer {
  id: string;
  listingId: string;
  buyerId: string;
  status: OfferStatus;
  counterAmount?: number;
  createdAt: string;
}

export interface OfferWithListing extends Offer {
  listing: Listing;
}

export interface WatchlistEntry {
  id: string;
  userId: string;
  listingId: string;
  addedAt: string;
}

export interface WatchlistItem extends WatchlistEntry {
  listing: Listing;
}

export interface AdminStats {
  total: number;
  byMetal: Record<Metal, number>;
  avgPrice: number;
  newThisWeek: number;
}

export type ValidationErrors = Record<string, string>;

export interface GoldPrice {
  date: string;
  pricePerGram: number;
}
