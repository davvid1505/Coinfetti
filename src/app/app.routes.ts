import { Routes } from '@angular/router';
import { adminGuard, userGuard } from './core/auth.guards';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Katalog monet',
    data: {
      description:
        'Przeglądaj i filtruj monety kolekcjonerskie: metal, kraj, rok i stan zachowania. Przy złotych monetach widzisz wartość kruszcu według NBP.',
    },
    loadComponent: () =>
      import('./pages/catalog/catalog.component').then((m) => m.CatalogComponent),
  },
  {
    path: 'monety/:id',
    title: 'Szczegóły monety',
    data: {
      description:
        'Zdjęcia awersu i rewersu, dane monety, wycena kruszcu według NBP i oferta kupna.',
    },
    loadComponent: () =>
      import('./pages/coin-details/coin-details.component').then((m) => m.CoinDetailsComponent),
  },
  {
    path: 'wystaw',
    title: 'Wystaw monetę',
    data: { description: 'Wystaw monetę na sprzedaż w czterech prostych krokach.' },
    canActivate: [userGuard],
    loadComponent: () =>
      import('./pages/listing-form/listing-form.component').then((m) => m.ListingFormComponent),
  },
  {
    path: 'obserwowane',
    title: 'Moje Coinfetti',
    data: { description: 'Obserwowane monety, Twoje oferty kupna i wystawione monety.' },
    canActivate: [userGuard],
    loadComponent: () =>
      import('./pages/watchlist/watchlist.component').then((m) => m.WatchlistComponent),
  },
  {
    path: 'admin',
    title: 'Panel admina',
    data: { description: 'Moderacja ofert i statystyki giełdy Coinfetti.' },
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent),
  },
  {
    path: 'logowanie',
    title: 'Logowanie',
    data: { description: 'Wybierz konto testowe: user lub admin.' },
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'o-projekcie',
    title: 'O projekcie',
    data: {
      description:
        'Coinfetti to projekt końcowy Frontend Academy 2026: Angular, signals, json-server i NBP.',
    },
    loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
  },
  {
    path: '404',
    title: 'Nie znaleziono strony',
    data: { description: 'Nie ma strony pod tym adresem.' },
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
  {
    path: '**',
    title: 'Nie znaleziono strony',
    data: { description: 'Nie ma strony pod tym adresem.' },
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
