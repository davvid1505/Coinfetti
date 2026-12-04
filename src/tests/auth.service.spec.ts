import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../app/core/auth.service';

describe('AuthService', () => {
  let auth: AuthService;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    auth = TestBed.inject(AuthService);
  });

  it('na start jest gość', () => {
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('loguje usera bez praw admina', async () => {
    await auth.signInAs('user1');

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.isAdmin()).toBe(false);
  });

  it('loguje admina', async () => {
    await auth.signInAs('admin1');

    expect(auth.isAdmin()).toBe(true);
  });

  it('wylogowuje', async () => {
    await auth.signInAs('user1');
    await auth.logout();

    expect(auth.isAuthenticated()).toBe(false);
  });
});
