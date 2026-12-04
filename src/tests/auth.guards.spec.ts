import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import { adminGuard } from '../app/core/auth.guards';
import { AuthService } from '../app/core/auth.service';

describe('adminGuard', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  async function enterAdminAs(username: string) {
    await TestBed.inject(AuthService).signInAs(username);
    return TestBed.runInInjectionContext(() =>
      adminGuard({} as ActivatedRouteSnapshot, { url: '/admin' } as RouterStateSnapshot),
    );
  }

  it('wpuszcza admina', async () => {
    expect(await enterAdminAs('admin1')).toBe(true);
  });

  it('usera odsyła do katalogu', async () => {
    const result = await enterAdminAs('user1');

    expect(result).toEqual(TestBed.inject(Router).parseUrl('/'));
  });
});
