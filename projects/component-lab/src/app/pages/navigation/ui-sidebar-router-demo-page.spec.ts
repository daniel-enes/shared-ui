import { TestBed } from '@angular/core/testing';
import {
  NavigationEnd,
  provideRouter,
  Router,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { filter, firstValueFrom } from 'rxjs';

import { routes } from '../../app.routes';

describe('UiSidebarRouterDemoPage', () => {
  let originalViewportWidth: PropertyDescriptor | undefined;

  beforeEach(() => {
    originalViewportWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth');
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: 1200,
    });
    window.dispatchEvent(new Event('resize'));

    TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    });
  });

  afterEach(() => {
    if (originalViewportWidth) {
      Object.defineProperty(window, 'innerWidth', originalViewportWidth);
    }
    window.dispatchEvent(new Event('resize'));
  });

  function getSidebarLink(host: HTMLElement, label: string): HTMLAnchorElement {
    const link = Array.from(
      host.querySelectorAll<HTMLAnchorElement>('a[uiSidebarLink]'),
    ).find(candidate => candidate.textContent?.includes(label));

    if (!link) {
      throw new Error(`Sidebar link "${label}" was not found`);
    }

    return link;
  }

  function setViewportWidth(width: number): void {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: width,
    });
    window.dispatchEvent(new Event('resize'));
  }

  async function withViewportWidth(
    width: number,
    action: () => Promise<void>,
  ): Promise<void> {
    const originalWidth = originalViewportWidth;

    try {
      setViewportWidth(width);
      await action();
    } finally {
      if (originalWidth) {
        Object.defineProperty(window, 'innerWidth', originalWidth);
      } else {
        Reflect.deleteProperty(window, 'innerWidth');
      }
      window.dispatchEvent(new Event('resize'));
    }
  }

  it('renders the default route, updates the active link, and keeps the Sidebar mounted', async () => {
    const harness = await RouterTestingHarness.create(
      '/navigation/ui-sidebar-router',
    );
    const shell = harness.routeNativeElement as HTMLElement;
    const sidebar = shell.querySelector('ui-sidebar');
    const overviewLink = getSidebarLink(shell, 'Visão geral');

    expect(sidebar).toBeTruthy();
    expect(shell.querySelector('main h2')?.textContent).toContain('Visão geral');
    expect(overviewLink.classList).toContain('active');
    expect(overviewLink.getAttribute('aria-current')).toBe('page');

    await harness.navigateByUrl('/navigation/ui-sidebar-router/requests');
    harness.detectChanges();

    const requestsLink = getSidebarLink(shell, 'Solicitações');
    expect(harness.routeNativeElement).toBe(shell);
    expect(shell.querySelector('ui-sidebar')).toBe(sidebar);
    expect(shell.querySelector('main h2')?.textContent).toContain('Solicitações');
    expect(requestsLink.classList).toContain('active');
    expect(requestsLink.getAttribute('aria-current')).toBe('page');
    expect(overviewLink.classList).not.toContain('active');
    expect(overviewLink.hasAttribute('aria-current')).toBe(false);
  });

  it('supports direct navigation to an internal route', async () => {
    const harness = await RouterTestingHarness.create(
      '/navigation/ui-sidebar-router/settings',
    );
    const shell = harness.routeNativeElement as HTMLElement;
    const settingsLink = getSidebarLink(shell, 'Configurações');

    expect(shell.querySelector('main h2')?.textContent).toContain('Configurações');
    expect(settingsLink.classList).toContain('active');
    expect(settingsLink.getAttribute('aria-current')).toBe('page');
  });

  it('toggles Sidebar and group expansion through their public controls', async () => {
    const harness = await RouterTestingHarness.create(
      '/navigation/ui-sidebar-router/overview',
    );
    const shell = harness.routeNativeElement as HTMLElement;
    const groupButton = shell.querySelector(
      'ui-sidebar-group button',
    ) as HTMLButtonElement;

    expect(groupButton.getAttribute('aria-expanded')).toBe('true');
    groupButton.click();
    harness.detectChanges();
    expect(groupButton.getAttribute('aria-expanded')).toBe('false');

    const collapseButton = shell.querySelector(
      'button[aria-label="Recolher navegação"]',
    ) as HTMLButtonElement;
    collapseButton.click();
    harness.detectChanges();

    const expandButton = shell.querySelector(
      'button[aria-label="Expandir navegação"]',
    ) as HTMLButtonElement;
    expect(expandButton.getAttribute('aria-expanded')).toBe('false');

    expandButton.click();
    harness.detectChanges();
    expect(
      shell.querySelector('button[aria-label="Recolher navegação"]'),
    ).toBeTruthy();
  });

  it('opens and closes the mobile Sidebar, then continues navigating through its links', async () => {
    await withViewportWidth(800, async () => {
      const harness = await RouterTestingHarness.create(
        '/navigation/ui-sidebar-router/overview',
      );
      const shell = harness.routeNativeElement as HTMLElement;
      const sidebarElement = shell.querySelector(
        'aside[aria-label="Navegação do portal administrativo"]',
      );
      const openButton = Array.from(
        shell.querySelectorAll<HTMLButtonElement>('button'),
      ).find(button => button.textContent?.includes('Abrir navegação'));

      if (!sidebarElement || !openButton) {
        throw new Error('The mobile Sidebar controls were not rendered');
      }

      const sidebar = sidebarElement;
      expect(sidebar.getAttribute('aria-hidden')).toBe('true');
      expect(sidebar.hasAttribute('inert')).toBe(true);

      openButton.click();
      harness.detectChanges();

      expect(sidebar.getAttribute('role')).toBe('dialog');
      expect(sidebar.getAttribute('aria-modal')).toBe('true');
      expect(sidebar.hasAttribute('aria-hidden')).toBe(false);
      expect(sidebar.hasAttribute('inert')).toBe(false);

      const closeButton = shell.querySelector(
        'button[aria-label="Fechar navegação"]',
      ) as HTMLButtonElement;
      closeButton.click();
      harness.detectChanges();

      expect(sidebar.getAttribute('aria-hidden')).toBe('true');
      expect(sidebar.hasAttribute('inert')).toBe(true);

      openButton.click();
      harness.detectChanges();

      const requestsLink = getSidebarLink(shell, 'Solicitações');
      const router = TestBed.inject(Router);
      const navigationEnd = firstValueFrom(
        router.events.pipe(filter(event => event instanceof NavigationEnd)),
      );
      requestsLink.click();
      await navigationEnd;
      harness.detectChanges();

      expect(router.url).toBe('/navigation/ui-sidebar-router/requests');
      expect(shell.querySelector('main h2')?.textContent).toContain('Solicitações');
      expect(requestsLink.classList).toContain('active');
      expect(sidebar.getAttribute('aria-hidden')).toBe('true');
    });
  });
});
