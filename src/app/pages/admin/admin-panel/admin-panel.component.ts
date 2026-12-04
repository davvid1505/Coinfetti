import { ChangeDetectionStrategy, Component, effect, inject, viewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { AdminStore, matchesAdminFilter, StatusFilter } from '../../../core/admin.store';
import { formatIsoDate, formatPln, listingPath } from '../../../core/utils';
import { Listing } from '../../../core/models';
import { LISTING_STATUSES } from '../../../core/constants';
import { PolishPaginatorIntl } from './polish-paginator-intl';

const ADMIN_PAGE_SIZE = 10;

@Component({
  selector: 'app-admin-panel',
  imports: [
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    RouterLink,
  ],
  providers: [AdminStore, { provide: MatPaginatorIntl, useClass: PolishPaginatorIntl }],
  templateUrl: './admin-panel.component.html',
  styleUrl: './admin-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminPanelComponent {
  protected store = inject(AdminStore);
  private dialog = inject(MatDialog);
  private sort = viewChild(MatSort);
  private paginator = viewChild(MatPaginator);

  protected pageSize = ADMIN_PAGE_SIZE;
  protected columns = ['coin', 'seller', 'price', 'createdAt', 'status', 'actions'];
  protected statusFilters: { value: StatusFilter; label: string }[] = [
    { value: 'ALL', label: 'Wszystkie' },
    { value: 'ACTIVE', label: 'Aktywne' },
    { value: 'HIDDEN', label: 'Ukryte' },
    { value: 'SOLD', label: 'Sprzedane' },
  ];
  protected dataSource = new MatTableDataSource<Listing>([]);

  constructor() {
    this.dataSource.filterPredicate = (listing, filter) => {
      return matchesAdminFilter(listing, JSON.parse(filter));
    };
    this.dataSource.sortingDataAccessor = (listing, column) => {
      if (column === 'price') {
        return listing.price;
      }
      if (column === 'createdAt') {
        return listing.createdAt;
      }
      if (column === 'seller') {
        return listing.sellerId.toLocaleLowerCase('pl');
      }
      if (column === 'status') {
        return listing.status;
      }
      return listing.title.toLocaleLowerCase('pl');
    };

    effect(() => {
      this.dataSource.data = this.store.listings();
    });
    effect(() => {
      this.dataSource.filter = JSON.stringify(this.store.filter());
      this.dataSource.paginator?.firstPage();
    });
    effect(() => {
      this.dataSource.sort = this.sort() ?? null;
      this.dataSource.paginator = this.paginator() ?? null;
    });
  }

  protected tiles() {
    const stats = this.store.stats();
    let total = '-';
    let metals = '-';
    let avgPrice = '-';
    let newThisWeek = '-';
    if (stats) {
      total = String(stats.total);
      metals = `${stats.byMetal.AU} / ${stats.byMetal.AG} / ${stats.byMetal.CU}`;
      avgPrice = formatPln(stats.avgPrice);
      newThisWeek = String(stats.newThisWeek);
    }
    return [
      { label: 'Wszystkie oferty', value: total, color: 'sky' },
      { label: 'Złoto / srebro / miedź', value: metals, color: 'butter' },
      { label: 'Średnia cena', value: avgPrice, color: 'mint' },
      { label: 'Nowe w tym tygodniu', value: newThisWeek, color: 'pink' },
    ];
  }

  protected statusOf(listing: Listing) {
    return LISTING_STATUSES[listing.status];
  }

  protected price(listing: Listing) {
    return formatPln(listing.price);
  }

  protected date(listing: Listing) {
    return formatIsoDate(listing.createdAt.slice(0, 10));
  }

  protected link(listing: Listing) {
    return listingPath(listing.id);
  }

  protected search(event: Event) {
    this.store.setQuery((event.target as HTMLInputElement).value);
  }

  protected async confirmDelete(listing: Listing) {
    const file = await import('../delete-dialog/delete-dialog.component');
    const ref = this.dialog.open(file.DeleteDialogComponent, {
      data: { title: listing.title },
      role: 'alertdialog',
      panelClass: 'cf-dialog',
      ariaLabelledBy: 'cf-delete-title',
      ariaDescribedBy: 'cf-delete-text',
      autoFocus: 'first-tabbable',
      restoreFocus: true,
      width: 'calc(100% - 32px)',
      maxWidth: '520px',
    });
    ref.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.store.remove(listing);
      }
    });
  }
}
