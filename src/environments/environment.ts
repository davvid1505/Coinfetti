import { HttpInterceptorFn } from '@angular/common/http';

export const environment = {
  nbpApiUrl: 'https://api.nbp.pl/api',
  apiInterceptors: [] as HttpInterceptorFn[],
};
