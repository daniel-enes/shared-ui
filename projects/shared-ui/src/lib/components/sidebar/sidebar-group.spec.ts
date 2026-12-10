import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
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
    <ui-sidebar ariaLabel="Primary navigation">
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

    return { fixture, host: fixture.componentInstance, groups };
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
});
