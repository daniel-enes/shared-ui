import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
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
    <ui-sidebar
      [collapsed]="collapsed()"
      (collapsedChange)="collapsed.set($event)"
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
    <ui-sidebar ariaLabel="Secondary navigation" [showCollapseToggle]="false" />
    <ui-sidebar id="custom-sidebar" ariaLabel="Custom navigation" [showCollapseToggle]="false" />
  `,
})
class TestHostComponent {
  readonly collapsed = signal(false);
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
});
