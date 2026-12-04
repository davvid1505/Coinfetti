import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime } from 'rxjs';
import { CoinCardComponent } from '../../../shared/coin-card/coin-card.component';
import { GRADE_SCALE, COUNTRIES, METALS } from '../../../core/constants';
import {
  catalogPath,
  parseCatalogQuery,
  serializeCatalogQuery,
  listingPath,
} from '../../../core/utils';
import { ListingsStore } from '../../../core/listings.store';
import { Grade, ListingQuery, ListingSort, Metal } from '../../../core/models';
import { WatchlistStore } from '../../../core/watchlist.store';
import { EMPTY_FILTERS, filtersToQuery, queryToFilters, YEAR_PATTERN } from './catalog-filters';
import { yearRangeValidator } from './year-range.validators';

const FILTER_DEBOUNCE_MS = 300;

@Component({
  selector: 'app-catalog-list',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    CoinCardComponent,
  ],
  templateUrl: './catalog-list.component.html',
  styleUrl: './catalog-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogListComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  protected store = inject(ListingsStore);
  private watchlist = inject(WatchlistStore);
  private heading = viewChild.required<ElementRef<HTMLElement>>('heading');
  private lastEmitted: string | null = null;

  protected form = inject(NonNullableFormBuilder).group(
    {
      q: [EMPTY_FILTERS.q],
      metal: [EMPTY_FILTERS.metal as Metal | null],
      country: [EMPTY_FILTERS.country],
      yearFrom: [EMPTY_FILTERS.yearFrom, Validators.pattern(YEAR_PATTERN)],
      yearTo: [EMPTY_FILTERS.yearTo, Validators.pattern(YEAR_PATTERN)],
      grade: [EMPTY_FILTERS.grade as Grade | null],
      sort: [EMPTY_FILTERS.sort as ListingSort],
    },
    { validators: yearRangeValidator('yearFrom', 'yearTo') },
  );

  protected metalOptions = [
    { value: null, label: 'Wszystkie', color: 'butter' },
    { value: 'AU' as Metal, label: METALS.AU.name, color: METALS.AU.color },
    { value: 'AG' as Metal, label: METALS.AG.name, color: METALS.AG.color },
    { value: 'CU' as Metal, label: METALS.CU.name, color: METALS.CU.color },
  ];
  protected gradeOptions = [
    { value: null, label: 'Wszystkie stany' },
    ...GRADE_SCALE.map((grade) => ({ value: grade.code, label: `${grade.code} · ${grade.short}` })),
  ];
  protected sortOptions = [
    { value: 'newest', label: 'Najnowsze' },
    { value: 'price-asc', label: 'Cena: rosnąco' },
    { value: 'price-desc', label: 'Cena: malejąco' },
    { value: 'year-asc', label: 'Rok: od najstarszych' },
    { value: 'year-desc', label: 'Rok: od najnowszych' },
  ];
  protected countries = COUNTRIES;
  protected skeletons = [0, 1, 2, 3, 4, 5];

  constructor() {
    this.route.queryParams.pipe(takeUntilDestroyed()).subscribe((params) => {
      const query = parseCatalogQuery(new URLSearchParams(params).toString());
      this.syncFromUrl(query);
    });

    this.form.valueChanges
      .pipe(debounceTime(FILTER_DEBOUNCE_MS), takeUntilDestroyed())
      .subscribe(() => this.applyNow());
  }

  protected pages() {
    const pages = [];
    for (let page = 1; page <= this.store.pageCount(); page++) {
      pages.push(page);
    }
    return pages;
  }

  protected statusText() {
    if (this.store.isLoading()) {
      return 'Wczytywanie monet…';
    }
    return `Wyniki: ${this.store.total()}`;
  }

  protected selectMetal(metal: Metal | null) {
    this.form.controls.metal.setValue(metal);
  }

  protected clearFilters() {
    const filters = { ...EMPTY_FILTERS, sort: this.form.controls.sort.value };
    this.form.reset(filters, { emitEvent: false });
    this.go(filtersToQuery(filters));
  }

  protected applyNow() {
    this.go(filtersToQuery(this.form.getRawValue()));
  }

  protected goToPage(page: number) {
    if (page < 1 || page > this.store.pageCount() || page === this.store.page()) {
      return;
    }
    this.go({ ...this.store.query(), page: page });
    this.heading().nativeElement.focus();
  }

  protected openListing(listingId: string) {
    this.router.navigateByUrl(listingPath(listingId));
  }

  protected isWatched(listingId: string) {
    return this.watchlist.isWatched(listingId);
  }

  protected async toggleWatch(listingId: string) {
    if (this.watchlist.isPending(listingId)) {
      return;
    }
    try {
      await this.watchlist.toggle(listingId);
    } catch {
      this.watchlist.reload();
    }
  }

  private syncFromUrl(query: ListingQuery) {
    this.store.setQuery(query);
    const serialized = serializeCatalogQuery(query);
    if (serialized !== this.lastEmitted) {
      this.form.reset(queryToFilters(query), { emitEvent: false });
      this.lastEmitted = serialized;
    }
  }

  private go(query: ListingQuery) {
    const serialized = serializeCatalogQuery(query);
    if (serialized === serializeCatalogQuery(this.store.query())) {
      return;
    }
    this.lastEmitted = serialized;
    this.router.navigateByUrl(catalogPath(query));
  }
}
