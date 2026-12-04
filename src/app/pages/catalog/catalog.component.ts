import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GoldTickerComponent } from '../../shared/gold-ticker/gold-ticker.component';
import { CatalogListComponent } from './catalog-list/catalog-list.component';

@Component({
  selector: 'app-catalog',
  imports: [RouterLink, GoldTickerComponent, CatalogListComponent],
  templateUrl: './catalog.component.html',
  styleUrl: './catalog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogComponent {
  private document = inject(DOCUMENT);

  protected steps = [
    {
      title: 'Znajdź monetę',
      text: 'Szukaj i filtruj po metalu, kraju, roku i stanie zachowania.',
      color: 'mint',
    },
    {
      title: 'Sprawdź kruszec',
      text: 'Porównaj cenę złotej monety z wartością metalu według NBP.',
      color: 'peach',
    },
    {
      title: 'Złóż ofertę',
      text: 'Obserwuj monety i negocjuj cenę ze sprzedawcą.',
      color: 'lavender',
    },
  ];

  protected scrollToCatalog(event: MouseEvent): void {
    const heading = this.document.getElementById('cf-catalog-heading');
    if (heading) {
      event.preventDefault();
      heading.focus();
    }
  }
}
