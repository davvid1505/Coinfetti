import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import {
  formatPln,
  fineMetalLabel,
  gradeLabel,
  listingMeta,
  listingPath,
  isPlainLeftClick,
} from '../../core/utils';
import { METALS } from '../../core/constants';
import { Listing } from '../../core/models';

export type CoinCardVariant = 'full' | 'compact';

@Component({
  selector: 'app-coin-card',
  templateUrl: './coin-card.component.html',
  styleUrl: './coin-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoinCardComponent {
  listing = input.required<Listing>();
  variant = input<CoinCardVariant>('full');
  watched = input(false);
  openRequested = output<void>();
  watchRequested = output<void>();

  protected isCompact() {
    return this.variant() === 'compact';
  }

  protected href() {
    return listingPath(this.listing().id);
  }

  protected metalName() {
    return METALS[this.listing().metal].name;
  }

  protected meta() {
    return listingMeta(this.listing());
  }

  protected grade() {
    return gradeLabel(this.listing().grade);
  }

  protected fineMetal() {
    return fineMetalLabel(this.listing());
  }

  protected price() {
    return formatPln(this.listing().price);
  }

  protected watchLabel() {
    if (this.watched()) {
      return `Usuń z obserwowanych: ${this.listing().title}`;
    }
    return `Obserwuj: ${this.listing().title}`;
  }

  protected open(event: MouseEvent) {
    if (isPlainLeftClick(event)) {
      event.preventDefault();
      this.openRequested.emit();
    }
  }
}
