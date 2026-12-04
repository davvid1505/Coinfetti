import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { Router } from '@angular/router';

export type Role = 'user' | 'admin';

interface AuthUser {
  username: string;
  roles: readonly Role[];
}

const ACCOUNTS: readonly AuthUser[] = [
  { username: 'admin1', roles: ['admin', 'user'] },
  { username: 'user1', roles: ['user'] },
  { username: 'user2', roles: ['user'] },
];

const STORAGE_KEY = 'coinfetti-demo-user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private router = inject(Router);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  accounts = ACCOUNTS;
  user = signal<AuthUser | null>(null);

  constructor() {
    this.loadSession();
  }

  isAuthenticated() {
    return this.user() !== null;
  }

  isAdmin() {
    return this.hasRole('admin');
  }

  hasRole(role: Role) {
    return this.user()?.roles.includes(role) ?? false;
  }

  async login(returnPath = '/') {
    const path = safePath(returnPath);
    await this.router.navigate(['/logowanie'], {
      queryParams: { powrot: path === '/' ? null : path },
    });
  }

  async signInAs(username: string, returnPath?: string) {
    const account = this.accounts.find((a) => a.username === username);
    if (!account) {
      return;
    }
    this.user.set(account);
    try {
      sessionStorage.setItem(STORAGE_KEY, account.username);
    } catch {}
    await this.router.navigateByUrl(safePath(returnPath));
  }

  async logout() {
    this.user.set(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
    await this.router.navigateByUrl('/');
  }

  private loadSession() {
    if (!this.isBrowser) {
      return;
    }
    try {
      const username = sessionStorage.getItem(STORAGE_KEY);
      this.user.set(this.accounts.find((a) => a.username === username) ?? null);
    } catch {}
  }
}

function safePath(path: string | undefined) {
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/logowanie')) {
    return '/';
  }
  return path;
}
