import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { listingPath } from '../../../core/utils';
import { CoinRowView } from '../my-coinfetti.store';

@Component({
  selector: 'app-coin-row',
  imports: [MatIconModule, RouterLink],
  templateUrl: './coin-row.component.html',
  styleUrl: './coin-row.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoinRowComponent {
  row = input.required<CoinRowView>();
  remove = output<void>();

  protected link() {
    return listingPath(this.row().listing.id);
  }
}
