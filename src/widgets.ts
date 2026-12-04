import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { createCustomElement } from '@angular/elements';
import { createApplication } from '@angular/platform-browser';
import { CoinCardWidgetComponent } from './app/shared/coin-card-widget/coin-card-widget.component';
import { GoldTickerComponent } from './app/shared/gold-ticker/gold-ticker.component';
import { environment } from './environments/environment';

async function bootstrap(): Promise<void> {
  const app = await createApplication({
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(withFetch(), withInterceptors(environment.apiInterceptors)),
    ],
  });
  customElements.define(
    'coinfetti-gold-ticker',
    createCustomElement(GoldTickerComponent, { injector: app.injector }),
  );
  customElements.define(
    'coinfetti-coin-card',
    createCustomElement(CoinCardWidgetComponent, { injector: app.injector }),
  );
}

bootstrap().catch((err) => console.error(err));
