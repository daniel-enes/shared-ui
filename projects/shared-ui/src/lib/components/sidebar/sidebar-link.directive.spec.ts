import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  UiSidebar,
  UiSidebarLink,
  UiSidebarNavigation,
} from '../../../public-api';

@Component({
  standalone: true,
  imports: [UiSidebar, UiSidebarLink, UiSidebarNavigation],
  template: `
    <ui-sidebar
      [collapsed]="collapsed()"
      ariaLabel="Primary navigation"
      collapseLabel="Collapse navigation"
      expandLabel="Expand navigation"
      closeLabel="Close navigation"
    >
      <nav uiSidebarNavigation aria-label="Main menu">
        <a
          uiSidebarLink
          href="#dashboard"
          class="active"
          aria-current="page"
        >
          <i class="icon-dashboard" aria-hidden="true"></i>
          <span class="ui-sidebar-link-label">Dashboard</span>
        </a>
      </nav>
    </ui-sidebar>
  `,
})
class TestHostComponent {
  readonly collapsed = signal(false);
}

describe('UiSidebarLink', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  it('applies its class to a conventional anchor and preserves projected content', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    const icon = link.querySelector('i');
    const label = link.querySelector('.ui-sidebar-link-label') as HTMLElement;

    expect(link.getAttribute('href')).toBe('#dashboard');
    expect(link.classList).toContain('ui-sidebar-link');
    expect(link.classList).toContain('active');
    expect(link.getAttribute('aria-current')).toBe('page');
    expect(icon?.classList).toContain('icon-dashboard');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    expect(label.textContent).toContain('Dashboard');
    expect(window.getComputedStyle(link).display).toBe('flex');
    expect(window.getComputedStyle(link).textDecorationLine).toBe('none');

    fixture.destroy();
  });

  it('preserves the link name when the sidebar is collapsed without replacing consumer labels', () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    const label = link.querySelector('.ui-sidebar-link-label') as HTMLElement;

    expect(link.closest('.ui-sidebar')?.classList).toContain('ui-sidebar--collapsed');
    expect(link.getAttribute('aria-label')).toBeNull();
    expect(label.textContent).toContain('Dashboard');
    expect(label.getAttribute('aria-hidden')).toBeNull();
    expect(window.getComputedStyle(label).position).toBe('absolute');

    fixture.destroy();
  });
});
