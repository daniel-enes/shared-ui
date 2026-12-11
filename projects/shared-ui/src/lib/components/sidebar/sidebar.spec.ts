import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import {
  UiSidebar,
  UiSidebarFooter,
  UiSidebarHeader,
  UiSidebarLink,
  UiSidebarNavigation,
} from '../../../public-api';

@Component({
  standalone: true,
  imports: [
    UiSidebar,
    UiSidebarFooter,
    UiSidebarHeader,
    UiSidebarLink,
    UiSidebarNavigation,
  ],
  template: `
    <button type="button" (click)="mobileOpen.set(true)">Open navigation</button>
    <ui-sidebar
      [collapsed]="collapsed()"
      (collapsedChange)="collapsed.set($event)"
      [mobileOpen]="mobileOpen()"
      (mobileOpenChange)="mobileOpen.set($event)"
      [mobileBreakpoint]="mobileBreakpoint()"
      [closeLabel]="closeLabel()"
      [collapseLabel]="collapseLabel()"
      [expandLabel]="expandLabel()"
      ariaLabel="Primary navigation"
      [expandedWidth]="expandedWidth()"
      [collapsedWidth]="collapsedWidth()"
    >
      <div uiSidebarHeader>
        <span class="ui-sidebar-label">Brand</span>
      </div>
      <nav uiSidebarNavigation aria-label="Main menu">
        @for (item of items; track item) {
          <a uiSidebarLink [href]="'#' + item">
            <span class="ui-sidebar-link-label">{{ item }}</span>
          </a>
        }
      </nav>
      <div uiSidebarFooter>Footer</div>
    </ui-sidebar>
    <ui-sidebar
      ariaLabel="Secondary navigation"
      collapseLabel="Collapse navigation"
      expandLabel="Expand navigation"
      closeLabel="Close navigation"
      [mobileOpen]="secondaryMobileOpen()"
      (mobileOpenChange)="secondaryMobileOpen.set($event)"
      [showCollapseToggle]="false"
    />
    <ui-sidebar
      id="custom-sidebar"
      ariaLabel="Custom navigation"
      collapseLabel="Collapse navigation"
      expandLabel="Expand navigation"
      closeLabel="Close navigation"
      [showCollapseToggle]="false"
    />
  `,
})
class TestHostComponent {
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly secondaryMobileOpen = signal(false);
  readonly mobileBreakpoint = signal(992);
  readonly closeLabel = signal('Fechar navegação');
  readonly collapseLabel = signal('Recolher navegação');
  readonly expandLabel = signal('Expandir navegação');
  readonly expandedWidth = signal('18rem');
  readonly collapsedWidth = signal('5rem');
  readonly items = Array.from({ length: 20 }, (_, index) => `Page ${index + 1}`);
}

@Component({
  standalone: true,
  imports: [UiSidebar],
  template: `
    <ui-sidebar
      ariaLabel="Localized navigation"
      collapseLabel="Hide navigation"
      expandLabel="Show navigation"
      closeLabel="Close navigation"
    />
  `,
})
class CustomLabelsHostComponent {}

describe('UiSidebar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent, CustomLabelsHostComponent],
    }).compileComponents();
  });

  function createFixture() {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const sidebars = Array.from(
      fixture.nativeElement.querySelectorAll('.ui-sidebar'),
    ) as HTMLElement[];
    const sidebarHosts = Array.from(
      fixture.nativeElement.querySelectorAll('ui-sidebar'),
    ) as HTMLElement[];

    return {
      fixture,
      host: fixture.componentInstance,
      sidebar: sidebars[0],
      sidebars,
      sidebarHosts,
    };
  }

  function changeViewportWidth(width: number): void {
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: width,
    });
    window.dispatchEvent(new Event('resize'));
  }

  function setViewportWidth(width: number): () => void {
    const originalWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth');
    changeViewportWidth(width);

    return () => {
      if (originalWidth) {
        Object.defineProperty(window, 'innerWidth', originalWidth);
      }
      window.dispatchEvent(new Event('resize'));
    };
  }

  function createMobileFixture(width = 390) {
    const restoreViewport = setViewportWidth(width);
    return { ...createFixture(), restoreViewport };
  }

  it('creates the component in the expanded state', () => {
    const { host, sidebar } = createFixture();

    expect(sidebar).toBeTruthy();
    expect(host.collapsed()).toBe(false);
    expect(sidebar.classList).not.toContain('ui-sidebar--collapsed');
  });

  it('collapses and expands through its accessible button and synchronizes the model', () => {
    const { fixture, host, sidebar } = createFixture();
    const button = sidebar.querySelector('button') as HTMLButtonElement;

    expect(button.type).toBe('button');
    expect(button.tabIndex).toBe(0);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-label')).toBe('Recolher navegação');
    expect(button.getAttribute('aria-controls')).toBe(
      sidebar.querySelector('.ui-sidebar__navigation')?.id,
    );

    button.click();
    fixture.detectChanges();

    expect(host.collapsed()).toBe(true);
    expect(sidebar.classList).toContain('ui-sidebar--collapsed');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-label')).toBe('Expandir navegação');

    button.click();
    fixture.detectChanges();

    expect(host.collapsed()).toBe(false);
    expect(sidebar.classList).not.toContain('ui-sidebar--collapsed');
    expect(button.getAttribute('aria-expanded')).toBe('true');

    fixture.destroy();
  });

  it('uses custom accessible labels and updates them when collapsed state changes', () => {
    const fixture = TestBed.createComponent(CustomLabelsHostComponent);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      '.ui-sidebar__collapse-toggle',
    ) as HTMLButtonElement;

    expect(button.getAttribute('aria-label')).toBe('Hide navigation');

    button.click();
    fixture.detectChanges();

    expect(button.getAttribute('aria-label')).toBe('Show navigation');
    expect(button.getAttribute('aria-expanded')).toBe('false');

    fixture.destroy();
  });

  it('accepts external state and configurable widths', () => {
    const { fixture, host, sidebar } = createFixture();
    const componentHost = fixture.nativeElement.querySelector(
      'ui-sidebar',
    ) as HTMLElement;

    expect(componentHost.style.getPropertyValue('--ui-sidebar-default-width')).toBe('18rem');
    expect(componentHost.style.getPropertyValue('--ui-sidebar-default-collapsed-width')).toBe(
      '5rem',
    );

    host.expandedWidth.set('20rem');
    host.collapsedWidth.set('6rem');
    host.collapsed.set(true);
    fixture.detectChanges();

    expect(componentHost.style.getPropertyValue('--ui-sidebar-default-width')).toBe('20rem');
    expect(
      componentHost.style.getPropertyValue('--ui-sidebar-default-collapsed-width'),
    ).toBe('6rem');
    expect(sidebar.classList).toContain('ui-sidebar--collapsed');

    host.collapsed.set(false);
    fixture.detectChanges();
    expect(sidebar.classList).not.toContain('ui-sidebar--collapsed');

    fixture.destroy();
  });

  it('projects header, navigation, and footer into independently scrollable regions', () => {
    const { fixture, sidebar } = createFixture();
    const header = sidebar.querySelector('.ui-sidebar__header') as HTMLElement;
    const navigation = sidebar.querySelector('.ui-sidebar__navigation') as HTMLElement;
    const footer = sidebar.querySelector('.ui-sidebar__footer') as HTMLElement;

    expect(header.querySelector('[uiSidebarHeader]')?.textContent).toContain('Brand');
    expect(navigation.querySelector('[uiSidebarNavigation] a')).toBeTruthy();
    expect(navigation.querySelectorAll('a')).toHaveLength(20);
    expect(footer.textContent).toContain('Footer');
    expect(header.parentElement).toBe(sidebar);
    expect(navigation.parentElement).toBe(sidebar);
    expect(footer.parentElement).toBe(sidebar);
    expect(window.getComputedStyle(navigation).overflowY).toBe('auto');
    expect(window.getComputedStyle(header).flexShrink).toBe('0');
    expect(window.getComputedStyle(footer).flexShrink).toBe('0');

    fixture.destroy();
  });

  it('generates stable unique IDs and honors an omitted collapse toggle', () => {
    const { fixture, sidebarHosts, sidebars } = createFixture();
    const firstId = sidebarHosts[0].id;
    const secondId = sidebarHosts[1].id;

    expect(firstId).toBeTruthy();
    expect(secondId).toBeTruthy();
    expect(firstId).not.toBe(secondId);
    expect(sidebarHosts[2].id).toBe('custom-sidebar');
    expect(sidebars[1].querySelector('button')).toBeNull();
    expect(sidebars[2].querySelector('button')).toBeNull();

    sidebars[0].querySelector('button')?.click();
    fixture.detectChanges();

    expect(sidebarHosts[0].id).toBe(firstId);

    fixture.destroy();
  });

  it('keeps the mobile drawer closed initially and opens it through the model', () => {
    const { fixture, host, sidebar, sidebarHosts, restoreViewport } =
      createMobileFixture();
    const drawer = sidebarHosts[0];
    const openButton = fixture.nativeElement.querySelector(
      'button',
    ) as HTMLButtonElement;

    openButton.focus();
    fixture.detectChanges();

    expect(host.mobileOpen()).toBe(false);
    expect(document.activeElement).toBe(openButton);
    expect(drawer.classList).toContain('ui-sidebar-host--mobile');
    expect(drawer.classList).not.toContain('ui-sidebar-host--mobile-open');
    expect(sidebar.getAttribute('aria-hidden')).toBe('true');
    expect(sidebar.hasAttribute('inert')).toBe(true);

    host.mobileOpen.set(true);
    fixture.detectChanges();

    const closeButton = sidebar.querySelector(
      '.ui-sidebar__mobile-close',
    ) as HTMLButtonElement;
    expect(drawer.classList).toContain('ui-sidebar-host--mobile-open');
    expect(sidebar.getAttribute('role')).toBe('dialog');
    expect(sidebar.getAttribute('aria-modal')).toBe('true');
    expect(sidebar.getAttribute('aria-hidden')).toBeNull();
    expect(sidebar.hasAttribute('inert')).toBe(false);
    expect(closeButton.getAttribute('aria-label')).toBe('Fechar navegação');
    expect(document.activeElement).toBe(closeButton);

    host.mobileOpen.set(false);
    fixture.detectChanges();

    expect(drawer.classList).not.toContain('ui-sidebar-host--mobile-open');
    expect(document.activeElement).toBe(openButton);

    host.closeLabel.set('Close navigation');
    host.mobileOpen.set(true);
    fixture.detectChanges();
    expect(
      sidebar
        .querySelector('.ui-sidebar__mobile-close')
        ?.getAttribute('aria-label'),
    ).toBe('Close navigation');
    host.mobileOpen.set(false);
    fixture.detectChanges();

    fixture.destroy();
    restoreViewport();
  });

  it('does not leave focus in the closed drawer when no opener had focus', () => {
    const { fixture, host, sidebar, restoreViewport } = createMobileFixture();

    host.mobileOpen.set(true);
    fixture.detectChanges();
    const closeButton = sidebar.querySelector(
      '.ui-sidebar__mobile-close',
    ) as HTMLButtonElement;
    expect(document.activeElement).toBe(closeButton);

    host.mobileOpen.set(false);
    fixture.detectChanges();

    expect(sidebar.contains(document.activeElement)).toBe(false);

    fixture.destroy();
    restoreViewport();
  });

  it('closes the mobile drawer from its close button, backdrop, Escape, and link selection', () => {
    const { fixture, host, sidebar, restoreViewport } = createMobileFixture();
    const drawerHost = fixture.nativeElement.querySelector(
      'ui-sidebar',
    ) as HTMLElement;

    host.mobileOpen.set(true);
    fixture.detectChanges();
    (sidebar.querySelector('.ui-sidebar__mobile-close') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.mobileOpen()).toBe(false);

    host.mobileOpen.set(true);
    fixture.detectChanges();
    (drawerHost.querySelector('.ui-sidebar__backdrop') as HTMLElement).click();
    fixture.detectChanges();
    expect(host.mobileOpen()).toBe(false);

    host.mobileOpen.set(true);
    fixture.detectChanges();
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
    expect(host.mobileOpen()).toBe(false);

    host.mobileOpen.set(true);
    fixture.detectChanges();
    const link = sidebar.querySelector('a') as HTMLAnchorElement;
    link.addEventListener('click', event => event.preventDefault(), { once: true });
    link.click();
    fixture.detectChanges();
    expect(host.mobileOpen()).toBe(false);

    fixture.destroy();
    restoreViewport();
  });

  it('traps Tab and Shift+Tab inside the open mobile drawer', () => {
    const { fixture, host, sidebar, restoreViewport } = createMobileFixture();
    host.mobileOpen.set(true);
    fixture.detectChanges();

    const closeButton = sidebar.querySelector(
      '.ui-sidebar__mobile-close',
    ) as HTMLButtonElement;
    const links = Array.from(sidebar.querySelectorAll('a')) as HTMLAnchorElement[];
    const lastLink = links.at(-1) as HTMLAnchorElement;

    lastLink.focus();
    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(closeButton);

    closeButton.focus();
    document.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    expect(document.activeElement).toBe(lastLink);

    fixture.destroy();
    restoreViewport();
  });

  it('locks background scrolling until the last open sidebar closes', () => {
    const { fixture, host, restoreViewport } = createMobileFixture();
    const body = document.body;
    const documentElement = document.documentElement;
    const originalBodyOverflow = body.style.overflow;
    const originalDocumentOverflow = documentElement.style.overflow;

    host.mobileOpen.set(true);
    fixture.detectChanges();
    expect(body.style.overflow).toBe('hidden');
    expect(documentElement.style.overflow).toBe('hidden');

    host.secondaryMobileOpen.set(true);
    fixture.detectChanges();
    host.mobileOpen.set(false);
    fixture.detectChanges();
    expect(body.style.overflow).toBe('hidden');
    expect(documentElement.style.overflow).toBe('hidden');

    host.secondaryMobileOpen.set(false);
    fixture.detectChanges();
    expect(body.style.overflow).toBe(originalBodyOverflow);
    expect(documentElement.style.overflow).toBe(originalDocumentOverflow);

    fixture.destroy();
    restoreViewport();
  });

  it('restores focus, inertness, scrolling, and listeners when destroyed while open', () => {
    const removeWindowListener = vi.spyOn(window, 'removeEventListener');
    const removeDocumentListener = vi.spyOn(document, 'removeEventListener');
    const { fixture, host, restoreViewport } = createMobileFixture();
    const body = document.body;
    const documentElement = document.documentElement;
    const originalBodyOverflow = body.style.overflow;
    const originalDocumentOverflow = documentElement.style.overflow;
    const opener = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    host.mobileOpen.set(true);
    fixture.detectChanges();
    expect(opener.hasAttribute('inert')).toBe(true);
    expect(body.style.overflow).toBe('hidden');
    expect(documentElement.style.overflow).toBe('hidden');

    fixture.destroy();

    expect(opener.hasAttribute('inert')).toBe(false);
    expect(body.style.overflow).toBe(originalBodyOverflow);
    expect(documentElement.style.overflow).toBe(originalDocumentOverflow);
    expect(removeWindowListener).toHaveBeenCalledWith('resize', expect.any(Function));
    expect(removeDocumentListener).toHaveBeenCalledWith('keydown', expect.any(Function));

    removeWindowListener.mockRestore();
    removeDocumentListener.mockRestore();
    restoreViewport();
  });

  it('closes when the viewport crosses the configured breakpoint and preserves desktop behavior', () => {
    const { fixture, host, sidebar, sidebarHosts, restoreViewport } =
      createMobileFixture(800);

    expect(sidebarHosts[0].classList).toContain('ui-sidebar-host--mobile');
    host.mobileOpen.set(true);
    fixture.detectChanges();
    expect(host.mobileOpen()).toBe(true);

    changeViewportWidth(1000);
    fixture.detectChanges();
    expect(host.mobileOpen()).toBe(false);
    expect(sidebarHosts[0].classList).not.toContain('ui-sidebar-host--mobile');
    expect(sidebar.getAttribute('role')).toBeNull();

    host.mobileBreakpoint.set(1100);
    fixture.detectChanges();
    expect(sidebarHosts[0].classList).toContain('ui-sidebar-host--mobile');
    expect(sidebarHosts[0].classList).not.toContain('ui-sidebar-host--mobile-open');

    host.mobileOpen.set(true);
    fixture.detectChanges();
    changeViewportWidth(1200);
    fixture.detectChanges();
    expect(host.mobileOpen()).toBe(false);
    expect(sidebarHosts[0].classList).not.toContain('ui-sidebar-host--mobile');

    fixture.destroy();
    restoreViewport();
  });
});
