import {
  adminStats,
  fineMetalGrams,
  formatPln,
  parseCatalogQuery,
  parseDecimal,
} from '../app/core/utils';
import { Listing } from '../app/core/models';

describe('utils', () => {
  it('formatuje cenę w złotych', () => {
    expect(formatPln(7990)).toBe('7 990 zł');
    expect(formatPln(12.5)).toBe('12,50 zł');
  });

  it('czyta liczbę z przecinkiem', () => {
    expect(parseDecimal('3,49')).toBe(3.49);
    expect(parseDecimal('abc')).toBeNull();
  });

  it('liczy czysty kruszec', () => {
    expect(fineMetalGrams(3.49, 900)).toBe(3.14);
  });

  it('czyta filtry z adresu', () => {
    const query = parseCatalogQuery('metal=AU&page=2');

    expect(query.metal).toBe('AU');
    expect(query.page).toBe(2);
  });

  it('liczy statystyki dla admina', () => {
    const createdAt = new Date().toISOString();
    const listings = [
      { metal: 'AU', price: 100, createdAt },
      { metal: 'AG', price: 200, createdAt },
    ] as Listing[];

    const stats = adminStats(listings);

    expect(stats.total).toBe(2);
    expect(stats.byMetal).toEqual({ AU: 1, AG: 1, CU: 0 });
    expect(stats.avgPrice).toBe(150);
  });
});
