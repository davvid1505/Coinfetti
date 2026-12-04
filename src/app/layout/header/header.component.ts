import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { ThemeStore } from '../../core/theme.store';
import { isActivePath } from '../../core/utils';
import { NAV_ITEMS } from '../../core/constants';
import { GoldTickerComponent } from '../../shared/gold-ticker/gold-ticker.component';

const USER_MENU_ITEMS = [
  { label: 'Moje oferty', tab: 'oferty' },
  { label: 'Moje wystawione monety', tab: 'wystawione' },
];

@Component({
  selector: 'app-header',
  imports: [MatButtonModule, MatIconModule, MatMenuModule, RouterLink, GoldTickerComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private router = inject(Router);
  protected themeStore = inject(ThemeStore);
  protected auth = inject(AuthService);
  protected userMenuItems = USER_MENU_ITEMS;

  private currentUrl = signal(this.router.url);

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.currentUrl.set(this.router.url);
      }
    });
  }

  protected navItems() {
    return NAV_ITEMS.filter((item) => !item.requiredRole || this.auth.hasRole(item.requiredRole));
  }

  protected isActive(path: string) {
    const currentPath = this.currentUrl().split(/[?#]/)[0];
    return isActivePath(path, currentPath);
  }

  protected login() {
    this.auth.login(this.router.url);
  }

  protected logout() {
    this.auth.logout();
  }
}
