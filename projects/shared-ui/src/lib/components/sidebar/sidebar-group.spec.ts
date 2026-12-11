import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import {
  UiSidebar,
  UiSidebarGroup,
  UiSidebarGroupIcon,
  UiSidebarLink,
  UiSidebarNavigation,
} from '../../../public-api';

@Component({
  standalone: true,
  imports: [
    UiSidebar,
    UiSidebarGroup,
    UiSidebarGroupIcon,
    UiSidebarLink,
    UiSidebarNavigation,
  ],
  template: `
    <button id="outside-button" type="button">Outside</button>
    <ui-sidebar
      [collapsed]="collapsed()"
      (collapsedChange)="collapsed.set($event)"
      [mobileOpen]="mobileOpen()"
      (mobileOpenChange)="mobileOpen.set($event)"
      ariaLabel="Primary navigation"
      collapseLabel="Collapse navigation"
      expandLabel="Expand navigation"
      closeLabel="Close navigation"
    >
      <nav uiSidebarNavigation aria-label="Main menu">
        <ui-sidebar-group
          label="Users"
          [expanded]="usersExpanded()"
          (expandedChange)="usersExpanded.set($event)"
        >
          <ng-container uiSidebarGroupIcon>
            <span class="projected-icon" aria-hidden="true">Users icon</span>
          </ng-container>
          <a uiSidebarLink href="#users">
            <span class="ui-sidebar-link-label">User list</span>
          </a>
        </ui-sidebar-group>

        <ui-sidebar-group
          label="Reports"
          [expanded]="reportsExpanded()"
          (expandedChange)="reportsExpanded.set($event)"
        >
          <ng-container uiSidebarGroupIcon>
            <span class="reports-icon" aria-hidden="true">Reports icon</span>
          </ng-container>
          <a uiSidebarLink href="#reports">
            <span class="ui-sidebar-link-label">Annual report</span>
          </a>
        </ui-sidebar-group>

        <ui-sidebar-group label="Disabled group" [disabled]="true">
          <a uiSidebarLink href="#disabled">Disabled child</a>
        </ui-sidebar-group>
      </nav>
    </ui-sidebar>
  `,
})
class TestHostComponent {
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly usersExpanded = signal(false);
  readonly reportsExpanded = signal(false);
}

describe('UiSidebarGroup', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  function createFixture() {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const groups = Array.from(
      fixture.nativeElement.querySelectorAll('ui-sidebar-group'),
    ) as HTMLElement[];
    const sidebar = fixture.nativeElement.querySelector('.ui-sidebar') as HTMLElement;

    return { fixture, host: fixture.componentInstance, groups, sidebar };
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

  it('creates groups in the collapsed state with unique controlled submenu IDs', () => {
    const { fixture, groups } = createFixture();
    const buttons = groups.map(group => group.querySelector('button') as HTMLButtonElement);
    const panels = groups.map(group =>
      group.querySelector('.ui-sidebar-group__submenu') as HTMLElement,
    );

    expect(groups).toHaveLength(3);
    expect(buttons[0].getAttribute('aria-expanded')).toBe('false');
    expect(buttons[0].getAttribute('aria-controls')).toBe(panels[0].id);
    expect(panels[0].id).toBeTruthy();
    expect(new Set(panels.map(panel => panel.id)).size).toBe(3);
    expect(panels[0].hidden).toBe(true);

    fixture.destroy();
  });

  it('projects the group icon and links and toggles each submenu independently', () => {
    const { fixture, host, groups } = createFixture();
    const usersButton = groups[0].querySelector('button') as HTMLButtonElement;
    const reportsButton = groups[1].querySelector('button') as HTMLButtonElement;

    expect(groups[0].querySelector('.projected-icon')?.textContent).toContain('Users icon');

    usersButton.click();
    fixture.detectChanges();

    const usersPanel = groups[0].querySelector(
      '.ui-sidebar-group__submenu',
    ) as HTMLElement;
    expect(host.usersExpanded()).toBe(true);
    expect(usersButton.getAttribute('aria-expanded')).toBe('true');
    expect(usersPanel.hidden).toBe(false);
    expect(usersPanel.querySelector('a')?.textContent).toContain('User list');
    expect(host.reportsExpanded()).toBe(false);
    expect(reportsButton.getAttribute('aria-expanded')).toBe('false');

    reportsButton.click();
    fixture.detectChanges();

    expect(host.usersExpanded()).toBe(true);
    expect(host.reportsExpanded()).toBe(true);
    expect(reportsButton.getAttribute('aria-expanded')).toBe('true');

    usersButton.click();
    fixture.detectChanges();
    expect(host.usersExpanded()).toBe(false);
    expect(host.reportsExpanded()).toBe(true);

    fixture.destroy();
  });

  it('supports external expanded state and prevents toggling a disabled group', () => {
    const { fixture, host, groups } = createFixture();

    host.reportsExpanded.set(true);
    fixture.detectChanges();
    expect(groups[1].querySelector('button')?.getAttribute('aria-expanded')).toBe('true');

    const disabledButton = groups[2].querySelector('button') as HTMLButtonElement;
    expect(disabledButton.disabled).toBe(true);
    disabledButton.click();
    fixture.detectChanges();
    expect(disabledButton.getAttribute('aria-expanded')).toBe('false');
    expect(
      (groups[2].querySelector('.ui-sidebar-group__submenu') as HTMLElement).hidden,
    ).toBe(true);

    fixture.destroy();
  });

  it('opens one accessible flyout while collapsed without expanding the inline model', () => {
    const { fixture, host, groups, sidebar } = createFixture();
    const usersButton = groups[0].querySelector('button') as HTMLButtonElement;
    const usersPanel = groups[0].querySelector(
      '.ui-sidebar-group__submenu',
    ) as HTMLElement;

    host.collapsed.set(true);
    fixture.detectChanges();
    usersButton.click();
    fixture.detectChanges();

    expect(sidebar.classList).toContain('ui-sidebar--collapsed');
    expect(host.usersExpanded()).toBe(false);
    expect(usersButton.getAttribute('aria-expanded')).toBe('true');
    expect(usersButton.getAttribute('aria-controls')).toBe(usersPanel.id);
    expect(usersPanel.hasAttribute('hidden')).toBe(false);
    expect(usersPanel.getAttribute('role')).toBe('region');
    expect(usersPanel.getAttribute('aria-labelledby')).toBe(usersButton.id);
    expect(usersPanel.classList).toContain('ui-sidebar-group__submenu--flyout-open');
    expect(usersPanel.querySelector('a')?.textContent).toContain('User list');

    fixture.destroy();
  });

  it('switches the flyout when another group opens and closes it when toggled again', () => {
    const { fixture, host, groups } = createFixture();
    const usersButton = groups[0].querySelector('button') as HTMLButtonElement;
    const reportsButton = groups[1].querySelector('button') as HTMLButtonElement;
    const usersPanel = groups[0].querySelector(
      '.ui-sidebar-group__submenu',
    ) as HTMLElement;
    const reportsPanel = groups[1].querySelector(
      '.ui-sidebar-group__submenu',
    ) as HTMLElement;

    host.collapsed.set(true);
    fixture.detectChanges();
    usersButton.click();
    fixture.detectChanges();
    reportsButton.click();
    fixture.detectChanges();

    expect(usersButton.getAttribute('aria-expanded')).toBe('false');
    expect(usersPanel.getAttribute('aria-hidden')).toBe('true');
    expect(usersPanel.hasAttribute('inert')).toBe(true);
    expect(reportsButton.getAttribute('aria-expanded')).toBe('true');
    expect(reportsPanel.classList).toContain('ui-sidebar-group__submenu--flyout-open');

    reportsButton.click();
    fixture.detectChanges();

    expect(reportsButton.getAttribute('aria-expanded')).toBe('false');
    expect(reportsPanel.classList).not.toContain('ui-sidebar-group__submenu--flyout-open');

    fixture.destroy();
  });

  it('keeps clicks inside the flyout open and closes it for outside clicks', () => {
    const { fixture, host, groups } = createFixture();
    const usersButton = groups[0].querySelector('button') as HTMLButtonElement;
    const usersPanel = groups[0].querySelector(
      '.ui-sidebar-group__submenu',
    ) as HTMLElement;
    const outsideButton = fixture.nativeElement.querySelector(
      '#outside-button',
    ) as HTMLButtonElement;

    host.collapsed.set(true);
    fixture.detectChanges();
    usersButton.click();
    fixture.detectChanges();
    usersPanel.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(usersButton.getAttribute('aria-expanded')).toBe('true');

    outsideButton.click();
    fixture.detectChanges();
    expect(usersButton.getAttribute('aria-expanded')).toBe('false');

    fixture.destroy();
  });

  it('closes on Escape and returns focus to the group trigger', () => {
    const { fixture, host, groups } = createFixture();
    const usersButton = groups[0].querySelector('button') as HTMLButtonElement;

    host.collapsed.set(true);
    fixture.detectChanges();
    usersButton.focus();
    usersButton.click();
    fixture.detectChanges();

    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();

    expect(usersButton.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(usersButton);

    fixture.destroy();
  });

  it('closes after link selection without leaving focus in the flyout', () => {
    const { fixture, host, groups } = createFixture();
    const usersButton = groups[0].querySelector('button') as HTMLButtonElement;
    const usersPanel = groups[0].querySelector(
      '.ui-sidebar-group__submenu',
    ) as HTMLElement;
    const link = usersPanel.querySelector('a') as HTMLAnchorElement;

    host.collapsed.set(true);
    fixture.detectChanges();
    usersButton.click();
    fixture.detectChanges();
    link.addEventListener('click', event => event.preventDefault(), { once: true });
    link.click();
    fixture.detectChanges();

    expect(usersButton.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(usersButton);
    expect(usersPanel.contains(document.activeElement)).toBe(false);

    fixture.destroy();
  });

  it('closes the flyout when the sidebar expands', () => {
    const { fixture, host, groups } = createFixture();
    const usersButton = groups[0].querySelector('button') as HTMLButtonElement;
    const usersPanel = groups[0].querySelector(
      '.ui-sidebar-group__submenu',
    ) as HTMLElement;

    host.collapsed.set(true);
    fixture.detectChanges();
    usersButton.click();
    fixture.detectChanges();
    host.collapsed.set(false);
    fixture.detectChanges();

    expect(usersButton.getAttribute('aria-expanded')).toBe('false');
    expect(usersPanel.classList).not.toContain('ui-sidebar-group__submenu--flyout');
    expect(usersPanel.hidden).toBe(true);

    fixture.destroy();
  });

  it('closes the flyout at the mobile breakpoint and keeps groups inline in the drawer', () => {
    const restoreViewport = setViewportWidth(1200);
    const { fixture, host, groups, sidebar } = createFixture();
    const usersButton = groups[0].querySelector('button') as HTMLButtonElement;
    const usersPanel = groups[0].querySelector(
      '.ui-sidebar-group__submenu',
    ) as HTMLElement;

    host.collapsed.set(true);
    fixture.detectChanges();
    usersButton.click();
    fixture.detectChanges();
    expect(usersButton.getAttribute('aria-expanded')).toBe('true');

    changeViewportWidth(800);
    fixture.detectChanges();
    expect(usersButton.getAttribute('aria-expanded')).toBe('false');
    expect(usersPanel.classList).not.toContain('ui-sidebar-group__submenu--flyout');

    host.mobileOpen.set(true);
    fixture.detectChanges();
    usersButton.click();
    fixture.detectChanges();

    expect(sidebar.classList).toContain('ui-sidebar--mobile');
    expect(host.usersExpanded()).toBe(true);
    expect(usersButton.getAttribute('aria-expanded')).toBe('true');
    expect(usersPanel.hidden).toBe(false);
    expect(usersPanel.classList).not.toContain('ui-sidebar-group__submenu--flyout');

    fixture.destroy();
    restoreViewport();
  });

  it('removes document listeners when the sidebar is destroyed with a flyout open', () => {
    const removeDocumentListener = vi.spyOn(document, 'removeEventListener');
    const { fixture, host, groups } = createFixture();
    const usersButton = groups[0].querySelector('button') as HTMLButtonElement;

    host.collapsed.set(true);
    fixture.detectChanges();
    usersButton.click();
    fixture.detectChanges();
    fixture.destroy();

    expect(removeDocumentListener).toHaveBeenCalledWith(
      'click',
      expect.any(Function),
    );
    expect(removeDocumentListener).toHaveBeenCalledWith(
      'keydown',
      expect.any(Function),
    );
    expect(removeDocumentListener).toHaveBeenCalledWith(
      'scroll',
      expect.any(Function),
      true,
    );

    removeDocumentListener.mockRestore();
  });
});
