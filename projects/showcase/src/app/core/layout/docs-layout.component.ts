import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  ViewChild,
} from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterOutlet,
  type UrlTree,
} from '@angular/router';

import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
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

  private readonly document = inject(DOCUMENT);

  private readonly injector = inject(Injector);

  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('mobileNavigationToggle')
  private mobileNavigationToggle!: ElementRef<HTMLButtonElement>;

  @ViewChild(SidebarNavComponent)
  private sidebarNav!: SidebarNavComponent;

  readonly pageAvailability = signal<{ availableLang: string } | null>(null);

  readonly mobileNavigationOpen = signal(false);

  readonly currentLang = toSignal(
    this.transloco.langChanges$,
    { initialValue: this.transloco.getActiveLang() }
  );

  private lastDocumentPath: string | null = null;

  constructor() {

    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(event => {
      this.updatePageAvailability();

      const urlTree = this.router.parseUrl(event.urlAfterRedirects);
      const nextDocumentPath = this.documentPath(urlTree);
      const shouldFocusHeading = this.lastDocumentPath !== nextDocumentPath;
      this.lastDocumentPath = nextDocumentPath;

      if (this.mobileNavigationOpen()) {
        this.closeMobileNavigation(false);
      }

      if (shouldFocusHeading && !urlTree.fragment) {
        this.focusHeadingAfterRender(nextDocumentPath);
      }
    });

    if (this.router.navigated) {
      this.updatePageAvailability();
      const urlTree = this.router.parseUrl(this.router.url);
      const currentDocumentPath = this.documentPath(urlTree);
      this.lastDocumentPath = currentDocumentPath;

      if (!urlTree.fragment) {
        this.focusHeadingAfterRender(currentDocumentPath);
      }
    }

    const desktopViewport = this.document.defaultView?.matchMedia?.('(min-width: 992px)');

    if (desktopViewport) {
      const closeMobileNavigationOnDesktop = (event: MediaQueryListEvent): void => {
        if (event.matches && this.mobileNavigationOpen()) {
          this.closeMobileNavigation(false);
          afterNextRender(
            () => this.sidebarNav.focusActiveNavigationItem(),
            { injector: this.injector }
          );
        }
      };

      desktopViewport.addEventListener('change', closeMobileNavigationOnDesktop);
      this.destroyRef.onDestroy(() => {
        desktopViewport.removeEventListener('change', closeMobileNavigationOnDesktop);
      });
    }
  }

  toggleMobileNavigation(): void {

    if (this.mobileNavigationOpen()) {
      this.closeMobileNavigation();
      return;
    }

    this.mobileNavigationOpen.set(true);
    afterNextRender(
      () => this.sidebarNav.focusFirstMobileElement(),
      { injector: this.injector }
    );
  }

  closeMobileNavigation(restoreFocus = true): void {

    if (!this.mobileNavigationOpen()) {
      return;
    }

    this.mobileNavigationOpen.set(false);

    if (restoreFocus) {
      afterNextRender(
        () => this.mobileNavigationToggle.nativeElement.focus(),
        { injector: this.injector }
      );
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

  private focusHeadingAfterRender(expectedPath: string): void {

    afterNextRender(() => {
      const urlTree = this.router.parseUrl(this.router.url);

      if (this.documentPath(urlTree) !== expectedPath || urlTree.fragment) {
        return;
      }

      const heading = this.document.querySelector<HTMLElement>(
        '#main-content h1[tabindex="-1"]'
      );

      if (!heading?.closest('[hidden]')) {
        heading?.focus();
      }
    }, { injector: this.injector });
  }

  private documentPath(urlTree: UrlTree): string {

    return this.router.serializeUrl(urlTree).replace(/[?#].*$/, '');
  }

}
