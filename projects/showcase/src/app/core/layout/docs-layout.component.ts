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

  @ViewChild('navigationToggle')
  private navigationToggle!: ElementRef<HTMLButtonElement>;

  @ViewChild(SidebarNavComponent)
  private sidebarNav!: SidebarNavComponent;

  readonly pageAvailability = signal<{ availableLang: string } | null>(null);

  readonly mobileNavigationOpen = signal(false);

  readonly desktopSidebarCollapsed = signal(false);

  readonly isDesktop = signal(false);

  readonly currentLang = toSignal(
    this.transloco.langChanges$,
    { initialValue: this.transloco.getActiveLang() }
  );

  private lastDocumentPath: string | null = null;

  private previousOverflowStyles: {
    body: { value: string; priority: string };
    documentElement: { value: string; priority: string };
  } | null = null;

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
      this.isDesktop.set(desktopViewport.matches);

      const closeMobileNavigationOnDesktop = (event: MediaQueryListEvent): void => {
        this.isDesktop.set(event.matches);

        if (event.matches && this.mobileNavigationOpen()) {
          this.closeMobileNavigation(false);
          afterNextRender(
            () => {
              if (this.desktopSidebarCollapsed()) {
                this.navigationToggle.nativeElement.focus();
              } else {
                this.sidebarNav.focusActiveNavigationItem();
              }
            },
            { injector: this.injector }
          );
        }
      };

      desktopViewport.addEventListener('change', closeMobileNavigationOnDesktop);
      this.destroyRef.onDestroy(() => {
        desktopViewport.removeEventListener('change', closeMobileNavigationOnDesktop);
      });
    }

    this.destroyRef.onDestroy(() => this.restoreDocumentScroll());
  }

  toggleNavigation(): void {

    if (this.isDesktop()) {
      this.toggleDesktopSidebar();
      return;
    }

    this.toggleMobileNavigation();
  }

  focusMainContent(event: MouseEvent): void {

    event.preventDefault();
    this.document.getElementById('main-content')?.focus();
  }

  toggleMobileNavigation(): void {

    if (this.mobileNavigationOpen()) {
      this.closeMobileNavigation();
      return;
    }

    this.mobileNavigationOpen.set(true);
    this.lockDocumentScroll();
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
    this.restoreDocumentScroll();

    if (restoreFocus) {
      afterNextRender(
        () => this.navigationToggle.nativeElement.focus(),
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

  private toggleDesktopSidebar(): void {

    const collapse = !this.desktopSidebarCollapsed();

    if (collapse && this.sidebarNav.containsFocus()) {
      afterNextRender(
        () => this.navigationToggle.nativeElement.focus(),
        { injector: this.injector }
      );
    }

    this.desktopSidebarCollapsed.set(collapse);
  }

  private lockDocumentScroll(): void {

    const body = this.document.body;
    const documentElement = this.document.documentElement;

    if (this.previousOverflowStyles || !body || !documentElement) {
      return;
    }

    this.previousOverflowStyles = {
      body: {
        value: body.style.getPropertyValue('overflow'),
        priority: body.style.getPropertyPriority('overflow'),
      },
      documentElement: {
        value: documentElement.style.getPropertyValue('overflow'),
        priority: documentElement.style.getPropertyPriority('overflow'),
      },
    };

    body.style.setProperty('overflow', 'hidden');
    documentElement.style.setProperty('overflow', 'hidden');
  }

  private restoreDocumentScroll(): void {

    if (!this.previousOverflowStyles) {
      return;
    }

    const { body, documentElement } = this.previousOverflowStyles;
    const bodyStyle = this.document.body?.style;
    const documentElementStyle = this.document.documentElement?.style;

    if (bodyStyle) {
      this.restoreOverflowStyle(bodyStyle, body);
    }

    if (documentElementStyle) {
      this.restoreOverflowStyle(documentElementStyle, documentElement);
    }

    this.previousOverflowStyles = null;
  }

  private restoreOverflowStyle(
    style: CSSStyleDeclaration,
    previous: { value: string; priority: string }
  ): void {

    if (previous.value) {
      style.setProperty('overflow', previous.value, previous.priority);
      return;
    }

    style.removeProperty('overflow');
  }

}
