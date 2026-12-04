import { DEFAULT_SORT } from '../../../core/constants';
import { Grade, ListingQuery, ListingSort, Metal } from '../../../core/models';

export interface CatalogFilters {
  q: string;
  metal: Metal | null;
  country: string;
  yearFrom: string;
  yearTo: string;
  grade: Grade | null;
  sort: ListingSort;
}

export const EMPTY_FILTERS: CatalogFilters = {
  q: '',
  metal: null,
  country: '',
  yearFrom: '',
  yearTo: '',
  grade: null,
  sort: DEFAULT_SORT,
};

export const YEAR_PATTERN = /^\d{1,4}$/;

export function parseYear(value: string) {
  const trimmed = value.trim();
  const year = Number(trimmed);
  if (YEAR_PATTERN.test(trimmed) && year > 0) {
    return year;
  }
  return undefined;
}

export function filtersToQuery(filters: CatalogFilters): ListingQuery {
  let yearFrom = parseYear(filters.yearFrom);
  let yearTo = parseYear(filters.yearTo);
  if (yearFrom !== undefined && yearTo !== undefined && yearFrom > yearTo) {
    yearFrom = undefined;
    yearTo = undefined;
  }
  return {
    q: filters.q.trim() || undefined,
    metal: filters.metal ?? undefined,
    country: filters.country || undefined,
    yearFrom,
    yearTo,
    grade: filters.grade ?? undefined,
    sort: filters.sort === DEFAULT_SORT ? undefined : filters.sort,
  };
}

export function queryToFilters(query: ListingQuery): CatalogFilters {
  return {
    q: query.q ?? '',
    metal: query.metal ?? null,
    country: query.country ?? '',
    yearFrom: query.yearFrom?.toString() ?? '',
    yearTo: query.yearTo?.toString() ?? '',
    grade: query.grade ?? null,
    sort: query.sort ?? DEFAULT_SORT,
  };
}
