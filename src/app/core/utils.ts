import { DEFAULT_SORT, GRADE_SCALE, METALS } from './constants';
import { AdminStats, CoinImages, Grade, Listing, ListingQuery, ListingSort, Metal } from './models';

export function formatDecimal(value: number) {
  return value.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatPln(value: number) {
  let text = String(value);
  if (!Number.isInteger(value)) {
    text = value.toFixed(2);
  }
  const parts = text.split('.');
  let result = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ').replace('-', '−');
  if (parts[1]) {
    result = result + ',' + parts[1];
  }
  return result + ' zł';
}

export function formatGrams(value: number) {
  return value.toLocaleString('pl-PL', { maximumFractionDigits: 2 }) + ' g';
}

export function formatIsoDate(isoDate: string) {
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${day}.${month}.${year}`;
}

export function parseDecimal(text: string, maxDecimals = 2) {
  const cleaned = text.replace(/\s/g, '').replace(',', '.');
  const regex = new RegExp('^\\d+(\\.\\d{1,' + maxDecimals + '})?$');
  if (!regex.test(cleaned)) {
    return null;
  }
  return Number(cleaned);
}

export function fineMetalGrams(massG: number, purity: number) {
  return Math.round(((massG * purity) / 1000) * 100) / 100;
}

export function gradeDescription(grade: Grade) {
  return GRADE_SCALE.find((item) => item.code === grade) ?? GRADE_SCALE[0];
}

export function parseGrade(value: unknown) {
  const found = GRADE_SCALE.find((item) => item.code === value);
  return found ? found.code : null;
}

export function gradeLabel(grade: Grade) {
  if (grade === 'L') {
    return 'L · lustrzanka';
  }
  return `Stan ${grade}`;
}

export function metalAndPurity(listing: Listing) {
  const symbol = METALS[listing.metal].symbol;
  if (listing.metal === 'CU') {
    return symbol;
  }
  return `${symbol} ${listing.purity}`;
}

export function fineMetalLabel(listing: Listing) {
  if (listing.metal === 'CU') {
    return METALS.CU.name;
  }
  return `${formatGrams(listing.fineMetalG)} ${METALS[listing.metal].symbol}`;
}

export function listingMeta(listing: Listing) {
  return `${listing.country} · ${listing.year} · ${metalAndPurity(listing)} · ${formatGrams(listing.massG)}`;
}

export function listingPath(listingId: string) {
  return '/monety/' + encodeURIComponent(listingId);
}

const METAL_VALUES: Metal[] = ['AU', 'AG', 'CU'];
const SORT_VALUES: ListingSort[] = ['newest', 'price-asc', 'price-desc', 'year-asc', 'year-desc'];

function toPositiveInt(value: string | null) {
  const number = Number(value);
  if (Number.isInteger(number) && number > 0) {
    return number;
  }
  return undefined;
}

export function parseCatalogQuery(search: string) {
  const params = new URLSearchParams(search);

  const query: ListingQuery = {
    q: params.get('q')?.trim() || undefined,
    metal: METAL_VALUES.find((metal) => metal === params.get('metal')),
    country: params.get('country')?.trim() || undefined,
    yearFrom: toPositiveInt(params.get('yearFrom')),
    yearTo: toPositiveInt(params.get('yearTo')),
    grade: parseGrade(params.get('grade')) ?? undefined,
    sort: SORT_VALUES.find((sort) => sort === params.get('sort')),
    page: toPositiveInt(params.get('page')),
  };

  if (query.sort === DEFAULT_SORT) {
    query.sort = undefined;
  }
  if (query.page === 1) {
    query.page = undefined;
  }
  return query;
}

export function serializeCatalogQuery(query: ListingQuery) {
  const params = new URLSearchParams();
  if (query.q) {
    params.set('q', query.q);
  }
  if (query.metal) {
    params.set('metal', query.metal);
  }
  if (query.country) {
    params.set('country', query.country);
  }
  if (query.yearFrom !== undefined) {
    params.set('yearFrom', String(query.yearFrom));
  }
  if (query.yearTo !== undefined) {
    params.set('yearTo', String(query.yearTo));
  }
  if (query.grade) {
    params.set('grade', query.grade);
  }
  if (query.sort && query.sort !== DEFAULT_SORT) {
    params.set('sort', query.sort);
  }
  if (query.page !== undefined && query.page !== 1) {
    params.set('page', String(query.page));
  }
  return params.toString();
}

export function catalogPath(query: ListingQuery) {
  const search = serializeCatalogQuery(query);
  if (search) {
    return '/?' + search;
  }
  return '/';
}

export function isActivePath(itemPath: string, activePath: string) {
  if (itemPath === '/') {
    return activePath === '/' || activePath.startsWith('/monety/');
  }
  return activePath === itemPath || activePath.startsWith(itemPath + '/');
}

export function isPlainLeftClick(event: MouseEvent) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export function randomCoinImages(): CoinImages {
  const first = randomPhotoNumber();
  let second = randomPhotoNumber();
  while (second === first) {
    second = randomPhotoNumber();
  }
  return { obverse: photoPath(first), reverse: photoPath(second) };
}

function randomPhotoNumber() {
  return 1 + Math.floor(Math.random() * 20);
}

function photoPath(number: number) {
  return 'coins/coin-' + String(number).padStart(2, '0') + '.webp';
}

export function adminStats(listings: Listing[]): AdminStats {
  const byMetal = { AU: 0, AG: 0, CU: 0 };
  let priceSum = 0;
  let newThisWeek = 0;
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

  for (const listing of listings) {
    byMetal[listing.metal]++;
    priceSum += listing.price;
    if (Date.parse(listing.createdAt) >= weekAgo) {
      newThisWeek++;
    }
  }

  let avgPrice = 0;
  if (listings.length > 0) {
    avgPrice = Math.round(priceSum / listings.length);
  }
  return { total: listings.length, byMetal, avgPrice, newThisWeek };
}
