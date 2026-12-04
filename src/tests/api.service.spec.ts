import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApiService } from '../app/core/api.service';
import { AuthService } from '../app/core/auth.service';

describe('ApiService', () => {
  let api: ApiService;
  let http: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    await TestBed.inject(AuthService).signInAs('user1');
    api = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  it('nie pokazuje cudzej ukrytej monety', async () => {
    const result = api.getListing('cf-1');
    http.expectOne('api/listings/cf-1').flush({ status: 'HIDDEN', sellerId: 'user2' });

    await expect(result).rejects.toMatchObject({ status: 404 });
  });

  it('nie pozwala złożyć oferty na własną monetę', async () => {
    const result = api.sendOffer('cf-1', { amount: 10, message: '' });
    http.expectOne('api/listings/cf-1').flush({ status: 'ACTIVE', sellerId: 'user1' });

    await expect(result).rejects.toMatchObject({ status: 409 });
    http.expectNone('api/offers');
  });
});
