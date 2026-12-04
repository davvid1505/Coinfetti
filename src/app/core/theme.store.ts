import { DOCUMENT, inject, Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'coinfetti-theme';

@Injectable({ providedIn: 'root' })
export class ThemeStore {
  private document = inject(DOCUMENT);
  private userChose = false;

  isDark = signal(false);

  constructor() {
    const media = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');

    let saved: string | null | undefined = null;
    try {
      saved = this.document.defaultView?.localStorage?.getItem(STORAGE_KEY);
    } catch {}

    if (saved === 'light' || saved === 'dark') {
      this.userChose = true;
      this.apply(saved === 'dark');
    } else {
      this.apply(media?.matches ?? false);
    }

    media?.addEventListener('change', (event) => {
      if (!this.userChose) {
        this.apply(event.matches);
      }
    });
  }

  toggle() {
    this.userChose = true;
    this.apply(!this.isDark());
    try {
      this.document.defaultView?.localStorage?.setItem(
        STORAGE_KEY,
        this.isDark() ? 'dark' : 'light',
      );
    } catch {}
  }

  private apply(dark: boolean) {
    this.isDark.set(dark);
    this.document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }
}
