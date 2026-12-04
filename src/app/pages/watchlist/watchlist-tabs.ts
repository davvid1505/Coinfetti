export type WatchlistTab = 'obserwowane' | 'oferty' | 'wystawione';

export interface WatchlistTabInfo {
  id: WatchlistTab;
  label: string;
  color: 'mint' | 'lavender' | 'pink';
}

export const WATCHLIST_TABS: WatchlistTabInfo[] = [
  { id: 'obserwowane', label: 'Obserwowane', color: 'mint' },
  { id: 'oferty', label: 'Moje oferty kupna', color: 'lavender' },
  { id: 'wystawione', label: 'Moje wystawione', color: 'pink' },
];

export function parseWatchlistTab(value: unknown): WatchlistTab {
  if (value === 'oferty' || value === 'wystawione') {
    return value;
  }
  return 'obserwowane';
}

export function watchlistTabPath(tab: WatchlistTab) {
  if (tab === 'obserwowane') {
    return '/obserwowane';
  }
  return '/obserwowane?zakladka=' + tab;
}

export function nextTabIndex(key: string, current: number, count: number) {
  if (key === 'ArrowRight') {
    return (current + 1) % count;
  }
  if (key === 'ArrowLeft') {
    return (current - 1 + count) % count;
  }
  if (key === 'Home') {
    return 0;
  }
  if (key === 'End') {
    return count - 1;
  }
  return null;
}
