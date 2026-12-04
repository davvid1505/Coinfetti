import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import seed from '../../backend/seed.json';

const STORAGE_KEY = 'coinfetti-pages-db';

type Row = Record<string, any>;
type Database = Record<string, Row[]>;

export const fakeApiInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith('api/')) {
    return next(request);
  }

  const url = new URL(request.urlWithParams, 'http://fake/');
  const [, , name, id] = url.pathname.split('/');
  const db = loadDatabase();
  const rows = db[name];
  if (!rows) {
    return notFound();
  }

  if (request.method === 'GET' && !id) {
    return ok(findMany(db, rows, url.searchParams));
  }

  if (request.method === 'POST') {
    const created = { ...(request.body as Row), id: crypto.randomUUID().slice(0, 8) };
    rows.push(created);
    saveDatabase(db);
    return ok(created);
  }

  const row = rows.find((item) => item['id'] === decodeURIComponent(id ?? ''));
  if (!row) {
    return notFound();
  }

  if (request.method === 'PATCH') {
    Object.assign(row, request.body);
    saveDatabase(db);
  }

  if (request.method === 'DELETE') {
    db[name] = rows.filter((item) => item !== row);
    for (const dependent of url.searchParams.getAll('_dependent')) {
      db[dependent] = db[dependent].filter((item) => item['listingId'] !== row['id']);
    }
    saveDatabase(db);
  }

  return ok(row);
};

function ok(body: unknown) {
  return of(new HttpResponse({ status: 200, body: structuredClone(body) }));
}

function notFound() {
  return throwError(() => new HttpErrorResponse({ status: 404 }));
}

function loadDatabase(): Database {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {}
  return structuredClone(seed) as unknown as Database;
}

function saveDatabase(db: Database) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {}
}

function findMany(db: Database, rows: Row[], params: URLSearchParams) {
  const where = JSON.parse(params.get('_where') ?? '{}');
  let result = rows.filter((row) => matches(row, where));

  params.forEach((value, key) => {
    if (!key.startsWith('_')) {
      result = result.filter((row) => String(row[key]) === value);
    }
  });

  const sort = params.get('_sort');
  if (sort) {
    const descending = sort.startsWith('-');
    const field = descending ? sort.slice(1) : sort;
    result.sort((a, b) => {
      const order = a[field] > b[field] ? 1 : a[field] < b[field] ? -1 : 0;
      return descending ? -order : order;
    });
  }

  if (params.get('_embed') === 'listing') {
    result = result.map((row) => ({
      ...row,
      listing: db['listings'].find((listing) => listing['id'] === row['listingId']),
    }));
  }

  const perPage = Number(params.get('_per_page'));
  if (!perPage) {
    return result;
  }
  const pages = Math.max(1, Math.ceil(result.length / perPage));
  const page = Math.min(Number(params.get('_page') ?? 1), pages);
  const data = result.slice((page - 1) * perPage, page * perPage);
  return { data: data, items: result.length, pages: pages };
}

function matches(row: Row, where: Row): boolean {
  for (const [key, condition] of Object.entries(where)) {
    if (key === 'or') {
      if (!(condition as Row[]).some((option) => matches(row, option))) {
        return false;
      }
      continue;
    }
    const value = row[key];
    if (condition.eq !== undefined && value !== condition.eq) {
      return false;
    }
    if (condition.gte !== undefined && value < condition.gte) {
      return false;
    }
    if (condition.lte !== undefined && value > condition.lte) {
      return false;
    }
    if (condition.contains !== undefined) {
      if (!String(value).toLowerCase().includes(String(condition.contains).toLowerCase())) {
        return false;
      }
    }
  }
  return true;
}
