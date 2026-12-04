import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

const DEFAULT_DESCRIPTION =
  'Coinfetti - giełda monet kolekcjonerskich: katalog, wycena kruszcu według NBP i oferty kupna.';

@Injectable()
export class SeoTitleStrategy extends TitleStrategy {
  private titleService = inject(Title);
  private meta = inject(Meta);

  override updateTitle(snapshot: RouterStateSnapshot) {
    const routeTitle = this.buildTitle(snapshot);
    const title = routeTitle ? routeTitle + ' · Coinfetti' : 'Coinfetti';

    let route = snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    const description = route.data['description'] ?? DEFAULT_DESCRIPTION;

    this.titleService.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
  }
}
