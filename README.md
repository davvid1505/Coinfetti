# 🪙 Coinfetti

Giełda monet kolekcjonerskich. Projekt końcowy Frontend Academy 2026.

Monety, kraje i sprzedawcy są fikcyjni. Kurs złota jest prawdziwy i pochodzi z API NBP.

## 🚀 Uruchomienie

```bash
npm ci
npm start
```

Aplikacja: http://localhost:4200. Razem z nią startuje backend (json-server) na porcie 3000.

| Komenda                | Co robi                          |
| ---------------------- | -------------------------------- |
| `npm start`            | backend i aplikacja              |
| `npm run start:pages`  | aplikacja w profilu github-pages |
| `npm run api`          | sam backend                      |
| `npm run db:reset`     | przywraca dane startowe          |
| `npm test`             | uruchamia testy                  |
| `npm run build`        | buduje widgety i aplikację       |
| `npm run build:pages`  | build pod GitHub Pages           |
| `npm run lint`         | sprawdza kod ESLintem            |
| `npm run format`       | formatuje kod Prettierem         |
| `npm run format:check` | sprawdza formatowanie            |

## 🔀 Profile

| Profil         | Uruchomienie          | Backend                  | Renderowanie              |
| -------------- | --------------------- | ------------------------ | ------------------------- |
| `local`        | `npm start`           | json-server              | Server, Prerender, Client |
| `github-pages` | `npm run start:pages` | zamiennik w przeglądarce | Prerender, Client         |

W profilu `github-pages` dane startują z `backend/seed.json`, a zmiany zapisują się w
`localStorage` odwiedzającego. Każdy widzi więc tylko swoje zmiany.

Każdy push na `main` uruchamia lint, sprawdzenie formatowania, testy i build, a potem publikuje aplikację.

## 👥 Konta

| Konto            | Rola  | Co może                                                    |
| ---------------- | ----- | ---------------------------------------------------------- |
| gość             | brak  | przeglądać katalog i strony monet                          |
| `user1`, `user2` | user  | to co gość, a także obserwować, składać oferty i wystawiać |
| `admin1`         | admin | to co user, a także moderować oferty w panelu              |

## ✨ Funkcje

### Katalog

- wyszukiwarka po nazwie, kraju, nominale i roku
- filtry: metal (złoto, srebro, miedź), kraj, rok od–do, stan zachowania
- sortowanie: najnowsze, cena, rok
- strony po 12 monet
- filtry zapisują się w adresie, więc link można komuś wysłać

### Strona monety

- zdjęcia awersu i rewersu
- dane monety i skala stanów zachowania
- wycena złota: wartość kruszcu według NBP i premia kolekcjonerska
- obserwowanie monety
- oferta kupna z kwotą i wiadomością (nie wyższa niż cena, nie na własną monetę)

### Wystawianie monety

- formularz w 4 krokach: podstawy, metal i stan, zdjęcia, cena
- podgląd ogłoszenia na żywo
- szkic zapisuje się w przeglądarce
- zamiast uploadu zdjęć losują się przykładowe

### Moje Coinfetti

Trzy zakładki: obserwowane, moje oferty kupna i moje wystawione monety.

### Panel admina

- statystyki: liczba ofert, podział na metale, średnia cena, nowe w tym tygodniu
- tabela z wyszukiwarką, filtrem statusu, sortowaniem i stronami
- ukrywanie, przywracanie i usuwanie ofert

Ukrytą monetę widzi tylko jej sprzedawca i admin.

### Dodatki

- tryb jasny i ciemny
- kurs złota w nagłówku

## 🗺️ Adresy

| Adres          | Ekran              | Dostęp      |
| -------------- | ------------------ | ----------- |
| `/`            | katalog            | wszyscy     |
| `/monety/:id`  | strona monety      | wszyscy     |
| `/wystaw`      | wystawianie monety | user, admin |
| `/obserwowane` | Moje Coinfetti     | user, admin |
| `/admin`       | panel admina       | admin       |
| `/logowanie`   | wybór konta        | wszyscy     |
| `/o-projekcie` | o projekcie        | wszyscy     |

## 🖥️ Renderowanie

O tym, gdzie powstaje strona, decyduje `src/app/app.routes.server.ts`. Profil `github-pages`
podmienia go na `src/app/app.routes.server.github-pages.ts`. Tabela opisuje profil `local`.

| Tryb      | Gdzie powstaje HTML             | Strony                                                 |
| --------- | ------------------------------- | ------------------------------------------------------ |
| Server    | na serwerze przy każdym wejściu | katalog, strona monety                                 |
| Prerender | raz, podczas budowania          | `/o-projekcie`, `/404`                                 |
| Client    | w przeglądarce                  | `/wystaw`, `/obserwowane`, `/admin`, `/logowanie` itd. |

Strony zależne od konta renderują się w przeglądarce, bo serwer nie widzi, kto jest zalogowany.
Tryb Server działa w profilu `local`. Na GitHub Pages te strony renderuje przeglądarka.

## 🗄️ Backend

[json-server](https://github.com/typicode/json-server) (wersja beta) udostępnia dane z pliku JSON.

- `backend/seed.json` - dane startowe: 30 monet, 6 ofert, 4 obserwowane
- `backend/db.json` - dane robocze, tworzone przy pierwszym starcie
- `proxy.conf.json` - przekierowuje `/api/...` na port 3000

Zasoby: `listings`, `offers`, `watchlist`.

W profilu `github-pages` json-server nie działa. Zapytania `api/...` obsługuje w przeglądarce
`src/environments/fake-api.interceptor.ts`.

## 🛠️ Technologie

Angular 22 (standalone, signals, bez Zone.js), Angular Material, Angular Elements, SCSS,
TypeScript, SSR (Express), json-server, API NBP, Vitest, ESLint i Prettier.
