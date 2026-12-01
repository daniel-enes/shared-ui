import { Component, inject, signal } from '@angular/core';

import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';

import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs/operators';

import { LangSyncService } from '../i18n/lang-sync.service';
import { NotTranslatedNoticeComponent } from '../i18n/not-translated-notice.component';
import { ThemeToggleComponent } from '../theme/theme-toggle.component';
import { LangSwitchComponent } from '../i18n/lang-switch.component';
import { SidebarNavComponent } from '../navigation/sidebar-nav.component';
import { PageTocComponent } from '../navigation/page-toc.component';

@Component({
  selector: 'app-docs-layout',
  imports: [
    RouterLink,
    RouterOutlet,
    TranslocoPipe,
    ThemeToggleComponent,
    LangSwitchComponent,
    SidebarNavComponent,
    PageTocComponent,
    NotTranslatedNoticeComponent,
  ],
  standalone: true,
  styleUrl: './docs-layout.component.scss',
  templateUrl: './docs-layout.component.html',
})
export class DocsLayoutComponent {

  private readonly transloco = inject(TranslocoService);

  private readonly langSync = inject(LangSyncService);

  private readonly router = inject(Router);

  readonly pageAvailability = signal<{ availableLang: string } | null>(null);

  readonly currentLang = toSignal(
    this.transloco.langChanges$,
    { initialValue: this.transloco.getActiveLang() }
  );

  constructor() {

    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(() => this.updatePageAvailability());

    if (this.router.navigated) {
      this.updatePageAvailability();
    }
  }

  linkForHome(): string {

    return `/${this.currentLang()}/docs/getting-started/introduction`;
  }

  langLabel(lang: string): string {

    const key = lang === 'pt-BR' ? 'common.portuguese' : 'common.english';

    return this.transloco.translate(key);
  }

  private updatePageAvailability(): void {

    const rootRoute = this.router.routerState.snapshot.root;
    const requestedLang = rootRoute.firstChild?.paramMap.get('lang');
    let activeRoute = rootRoute;

    while (activeRoute.firstChild) {
      activeRoute = activeRoute.firstChild;
    }

    const availableLangs = activeRoute.data['availableLangs'] as readonly string[] | undefined;

    if (!requestedLang || !availableLangs || availableLangs.includes(requestedLang)) {
      this.pageAvailability.set(null);
      return;
    }

    const availableLang = availableLangs.find(lang => lang !== requestedLang);

    this.pageAvailability.set(availableLang ? { availableLang } : null);
  }

}
