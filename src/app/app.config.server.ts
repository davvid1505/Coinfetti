import { FetchBackend, HttpBackend, HttpRequest } from '@angular/common/http';
import { Injectable, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';

@Injectable()
class ServerApiBackend extends FetchBackend {
  override handle(request: HttpRequest<unknown>) {
    const url = request.url.replace(/^(https?:\/\/[^/]+)?\/?api\//, 'http://localhost:3000/');
    return super.handle(request.clone({ url }));
  }
}

export const serverConfig = mergeApplicationConfig(appConfig, {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    { provide: HttpBackend, useClass: ServerApiBackend },
  ],
});
