import { fakeApiInterceptor } from './fake-api.interceptor';

export const environment = {
  nbpApiUrl: 'https://api.nbp.pl/api',
  apiInterceptors: [fakeApiInterceptor],
};
