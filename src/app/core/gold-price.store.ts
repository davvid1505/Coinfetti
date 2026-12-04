import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { ApiService } from './api.service';
import { GoldPrice } from './models';

@Injectable({ providedIn: 'root' })
export class GoldPriceStore {
  private api = inject(ApiService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  price = signal<GoldPrice | null>(null);
  isLoading = signal(false);
  isUnavailable = signal(false);

  constructor() {
    if (this.isBrowser) {
      this.retry();
    }
  }

  async retry() {
    this.isLoading.set(true);
    this.isUnavailable.set(false);
    try {
      this.price.set(await this.api.getGoldPrice());
    } catch {
      this.price.set(null);
      this.isUnavailable.set(true);
    }
    this.isLoading.set(false);
  }
}
