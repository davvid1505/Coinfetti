import type { Role } from './auth.service';
import { Grade, ListingSort, ListingStatus, Metal, OfferStatus } from './models';

export const DEFAULT_SORT: ListingSort = 'newest';

export const COUNTRIES = [
  'Republika Coinfetti',
  'Wolne Miasto Konfetti',
  'Królestwo Konfetti',
  'Księstwo Mennicze',
];

interface MetalInfo {
  name: string;
  symbol: string;
  fineLabel: string;
  color: 'gold' | 'silver' | 'copper';
}

export const METALS: Record<Metal, MetalInfo> = {
  AU: { name: 'Złoto', symbol: 'Au', fineLabel: 'Czyste złoto', color: 'gold' },
  AG: { name: 'Srebro', symbol: 'Ag', fineLabel: 'Czyste srebro', color: 'silver' },
  CU: { name: 'Miedź', symbol: 'Cu', fineLabel: 'Czysta miedź', color: 'copper' },
};

interface GradeInfo {
  code: Grade;
  name: string;
  short: string;
  intl: string;
  description: string;
  color: string;
}

export const GRADE_SCALE: GradeInfo[] = [
  {
    code: 'I',
    name: 'Stan menniczy',
    short: 'menniczy',
    intl: 'UNC',
    description:
      'Nigdy w obiegu, bez śladów używania; dopuszczalne drobne ślady produkcji i lekka patyna.',
    color: 'mint',
  },
  {
    code: 'II',
    name: 'Stan znakomity',
    short: 'znakomity',
    intl: 'XF',
    description: 'Prawie idealna, minimalne ślady krótkiego obiegu widoczne dopiero z bliska.',
    color: 'sky',
  },
  {
    code: 'III',
    name: 'Stan bardzo piękny',
    short: 'bardzo piękny',
    intl: 'VF',
    description: 'Była w obiegu: przetarte detale, rysy lub drobne uszkodzenia.',
    color: 'lavender',
  },
  {
    code: 'IV',
    name: 'Stan piękny',
    short: 'piękny',
    intl: 'F',
    description: 'Długi obieg, mocne zużycie i rysy, ale napisy na awersie i rewersie czytelne.',
    color: 'butter',
  },
  {
    code: 'V',
    name: 'Stan bardzo dobry',
    short: 'bardzo dobry',
    intl: 'VG',
    description:
      'Mocno zużyta, część napisów (np. data) nieczytelna. Najniższy stan spotykany w handlu.',
    color: 'peach',
  },
  {
    code: 'L',
    name: 'Lustrzanka',
    short: 'lustrzanka',
    intl: 'PROOF',
    description:
      'Bita stemplem lustrzanym, bez śladów zużycia. To sposób bicia, nie stopień zużycia.',
    color: 'pink',
  },
];

export interface StatusInfo {
  label: string;
  chip: string;
}

export const LISTING_STATUSES: Record<ListingStatus, StatusInfo> = {
  ACTIVE: { label: 'Aktywna', chip: 'mint' },
  HIDDEN: { label: 'Ukryta', chip: 'skeleton' },
  SOLD: { label: 'Sprzedana', chip: 'silver' },
};

export const OFFER_STATUSES: Record<OfferStatus, StatusInfo> = {
  PENDING: { label: 'Oczekuje', chip: 'surface' },
  COUNTERED: { label: 'Kontroferta', chip: 'peach' },
  ACCEPTED: { label: 'Przyjęta', chip: 'mint' },
  REJECTED: { label: 'Odrzucona', chip: 'error' },
};

interface NavItem {
  path: string;
  label: string;
  color: string;
  requiredRole?: Role;
}

export const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Katalog', color: 'pink' },
  { path: '/wystaw', label: 'Wystaw monetę', color: 'lavender' },
  { path: '/obserwowane', label: 'Obserwowane', color: 'mint' },
  { path: '/admin', label: 'Panel', color: 'sky', requiredRole: 'admin' },
];
