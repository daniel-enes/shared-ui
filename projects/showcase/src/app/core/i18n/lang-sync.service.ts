import { inject, Injectable } from '@angular/core';

import { fromEvent } from 'rxjs';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { TranslocoService } from '@jsverse/transloco';

const SUPPORTED_LANGS = ['en', 'pt-BR'];

@Injectable({ providedIn: 'root' })
export class LangSyncService {

  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);

  constructor() {

    fromEvent(window, 'popstate').subscribe(() => {
      this.syncLangFromUrl();
    });

    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.syncLangFromUrl();
    });

    if (this.router.navigated) {
      this.syncLangFromUrl();
    }
  }

  private syncLangFromUrl(): void {

    const lang = this.extractLangFromUrl(this.router.url);

    if (!lang || !this.isSupported(lang)) {
      return;
    }

    if (lang !== this.transloco.getActiveLang()) {
      this.transloco.setActiveLang(lang);
    }

    this.updateDocumentLang(lang);
  }

  private extractLangFromUrl(url: string): string | null {

    const match = url.match(/^\/([a-z]{2}(?:-[A-Z]{2})?)\/|^\/([a-z]{2}(?:-[A-Z]{2})?)$/);

    if (match) {
      return match[1] ?? match[2];
    }

    return null;
  }

  private isSupported(lang: string): boolean {

    return SUPPORTED_LANGS.includes(lang);
  }

  private updateDocumentLang(lang: string): void {

    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }

}
