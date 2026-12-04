import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, Role } from './auth.service';

function roleGuard(role: Role): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.hasRole(role)) {
      return true;
    }

    if (auth.isAuthenticated()) {
      return router.parseUrl('/');
    }

    auth.login(state.url);
    return false;
  };
}

export const userGuard = roleGuard('user');
export const adminGuard = roleGuard('admin');
