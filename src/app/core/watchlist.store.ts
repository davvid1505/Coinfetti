import { effect, inject, Injectable, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { WatchlistItem } from './models';

@Injectable({ providedIn: 'root' })
export class WatchlistStore {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);

  items = signal<WatchlistItem[]>([]);
  isLoading = signal(false);
  hasError = signal(false);
  private watchedIds = signal<string[]>([]);
  private pendingIds = signal<string[]>([]);

  constructor() {
    effect(() => {
      this.auth.user();
      untracked(() => {
        this.items.set([]);
        this.watchedIds.set([]);
        this.reload();
      });
    });
  }

  isWatched(listingId: string) {
    return this.watchedIds().includes(listingId);
  }

  isPending(listingId: string) {
    return this.pendingIds().includes(listingId);
  }

  async reload() {
    const username = this.auth.user()?.username;
    if (!username) {
      this.isLoading.set(false);
      this.hasError.set(false);
      return;
    }

    this.isLoading.set(true);
    this.hasError.set(false);
    try {
      const items = await this.api.getWatchlist();
      if (username !== this.auth.user()?.username) {
        return;
      }
      this.items.set(items);
      this.watchedIds.set(items.map((item) => item.listingId));
    } catch {
      this.hasError.set(true);
    }
    this.isLoading.set(false);
  }

  async toggle(listingId: string) {
    if (!this.auth.isAuthenticated()) {
      this.auth.login(this.router.url);
      return 'login-required';
    }

    const wasWatched = this.isWatched(listingId);
    this.pendingIds.set([...this.pendingIds(), listingId]);

    try {
      if (wasWatched) {
        await this.api.removeFromWatchlist(listingId);
        this.watchedIds.set(this.watchedIds().filter((id) => id !== listingId));
        return 'unwatched';
      }
      await this.api.addToWatchlist(listingId);
      this.watchedIds.set([...this.watchedIds(), listingId]);
      return 'watched';
    } finally {
      this.pendingIds.set(this.pendingIds().filter((id) => id !== listingId));
    }
  }
}
