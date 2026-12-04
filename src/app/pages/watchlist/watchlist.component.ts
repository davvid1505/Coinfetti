import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  OnChanges,
  signal,
  viewChildren,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GoldTickerComponent } from '../../shared/gold-ticker/gold-ticker.component';
import { CoinRowComponent } from './coin-row/coin-row.component';
import { MyCoinfettiStore } from './my-coinfetti.store';
import {
  nextTabIndex,
  parseWatchlistTab,
  WATCHLIST_TABS,
  WatchlistTab,
  watchlistTabPath,
} from './watchlist-tabs';

const EMPTY_STATES = {
  obserwowane: {
    text: 'Kliknij serduszko przy monecie w katalogu, żeby ją obserwować.',
    action: 'Przejdź do katalogu',
    path: '/',
  },
  oferty: {
    text: 'Złóż ofertę kupna na stronie monety - tu zobaczysz odpowiedź sprzedawcy.',
    action: 'Przejdź do katalogu',
    path: '/',
  },
  wystawione: {
    text: 'Wystaw swoją pierwszą monetę - zajmie to cztery krótkie kroki.',
    action: 'Wystaw monetę',
    path: '/wystaw',
  },
};

@Component({
  selector: 'app-watchlist',
  imports: [RouterLink, CoinRowComponent, GoldTickerComponent],
  providers: [MyCoinfettiStore],
  templateUrl: './watchlist.component.html',
  styleUrl: './watchlist.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WatchlistComponent implements OnChanges {
  zakladka = input<string>();

  private router = inject(Router);

  protected store = inject(MyCoinfettiStore);
  protected tabs = WATCHLIST_TABS;
  protected selected = signal<WatchlistTab>('obserwowane');
  private tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  ngOnChanges() {
    this.selected.set(parseWatchlistTab(this.zakladka()));
  }

  protected rows() {
    return {
      obserwowane: this.store.watched(),
      oferty: this.store.offers(),
      wystawione: this.store.mine(),
    };
  }

  protected panel() {
    const tab = this.selected();
    return {
      tab: tab,
      label: WATCHLIST_TABS.find((item) => item.id === tab)?.label ?? '',
      rows: this.rows()[tab],
      loading: this.store.loading()[tab],
      failed: this.store.failed()[tab],
      empty: EMPTY_STATES[tab],
    };
  }

  protected select(tab: WatchlistTab) {
    if (tab !== this.selected()) {
      this.selected.set(tab);
      this.router.navigateByUrl(watchlistTabPath(tab));
    }
  }

  protected onTabKeydown(event: KeyboardEvent, index: number) {
    const next = nextTabIndex(event.key, index, WATCHLIST_TABS.length);
    if (next === null) {
      return;
    }
    event.preventDefault();
    this.select(WATCHLIST_TABS[next].id);
    this.tabButtons()[next]?.nativeElement.focus();
  }
}
