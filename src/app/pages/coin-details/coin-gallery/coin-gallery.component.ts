import { ChangeDetectionStrategy, Component, input, OnChanges, signal } from '@angular/core';
import { CoinImages } from '../../../core/models';

const SIDES: { side: 'obverse' | 'reverse'; label: string }[] = [
  { side: 'obverse', label: 'Awers' },
  { side: 'reverse', label: 'Rewers' },
];

@Component({
  selector: 'app-coin-gallery',
  templateUrl: './coin-gallery.component.html',
  styleUrl: './coin-gallery.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoinGalleryComponent implements OnChanges {
  images = input.required<CoinImages>();
  title = input.required<string>();

  protected sides = SIDES;
  protected side = signal<'obverse' | 'reverse'>('obverse');

  ngOnChanges() {
    this.side.set('obverse');
  }

  protected current() {
    if (this.side() === 'reverse') {
      return SIDES[1];
    }
    return SIDES[0];
  }
}
