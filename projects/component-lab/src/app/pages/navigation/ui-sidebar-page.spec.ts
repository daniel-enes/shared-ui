import { TestBed } from '@angular/core/testing';
import { UiSidebarPage } from './ui-sidebar-page';

describe('UiSidebarPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiSidebarPage],
    }).compileComponents();
  });

  function setViewportWidth(width: number): () => void {
    const originalWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth');
    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      value: width,
    });
    window.dispatchEvent(new Event('resize'));

    return () => {
      if (originalWidth) {
        Object.defineProperty(window, 'innerWidth', originalWidth);
      }
      window.dispatchEvent(new Event('resize'));
    };
  }

  it('creates the page with the real Sidebar and projected navigation', () => {
    const fixture = TestBed.createComponent(UiSidebarPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('ui-sidebar')).toBeTruthy();
    expect(element.querySelector('[uiSidebarHeader]')).toBeTruthy();
    expect(element.querySelector('[uiSidebarNavigation]')).toBeTruthy();
    expect(element.querySelector('[uiSidebarFooter]')).toBeTruthy();
    expect(element.querySelectorAll('ui-sidebar-group')).toHaveLength(4);
    expect(element.querySelectorAll('a[uiSidebarLink]').length).toBeGreaterThan(10);

    fixture.destroy();
  });

  it('updates collapse and width controls on the real Sidebar', () => {
    const restoreViewport = setViewportWidth(1200);
    const fixture = TestBed.createComponent(UiSidebarPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const sidebarHost = element.querySelector('ui-sidebar') as HTMLElement;
    const collapseControl = element.querySelector(
      '.ui-sidebar-demo__collapse-control button',
    ) as HTMLButtonElement;

    collapseControl.click();
    fixture.detectChanges();
    expect(sidebarHost.classList).toContain('ui-sidebar-host--collapsed');
    expect(element.querySelector('.ui-sidebar-demo__state')?.textContent).toContain(
      'recolhida',
    );

    const expandedWidth = element.querySelector(
      '#sidebar-expanded-width',
    ) as HTMLSelectElement;
    expandedWidth.value = '20rem';
    expandedWidth.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(sidebarHost.style.getPropertyValue('--ui-sidebar-default-width')).toBe('20rem');

    fixture.destroy();
    restoreViewport();
  });

  it('synchronizes expanded group controls in the inline navigation', () => {
    const restoreViewport = setViewportWidth(1200);
    const fixture = TestBed.createComponent(UiSidebarPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const groups = element.querySelectorAll('ui-sidebar-group');
    const firstGroupButton = groups[0].querySelector('button') as HTMLButtonElement;
    const secondGroupButton = groups[1].querySelector('button') as HTMLButtonElement;

    firstGroupButton.click();
    fixture.detectChanges();
    secondGroupButton.click();
    fixture.detectChanges();

    expect(firstGroupButton.getAttribute('aria-expanded')).toBe('true');
    expect(secondGroupButton.getAttribute('aria-expanded')).toBe('true');
    expect(element.querySelector('.ui-sidebar-demo__state')?.textContent).toContain(
      'Grupos inline expandidos: 2',
    );

    fixture.destroy();
    restoreViewport();
  });

  it('opens the actual mobile Drawer from the external control', () => {
    const restoreViewport = setViewportWidth(800);
    const fixture = TestBed.createComponent(UiSidebarPage);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const sidebarHost = element.querySelector('ui-sidebar') as HTMLElement;
    const openButton = element.querySelector(
      '.ui-sidebar-demo__open-drawer button',
    ) as HTMLButtonElement;

    openButton.click();
    fixture.detectChanges();

    expect(sidebarHost.classList).toContain('ui-sidebar-host--mobile-open');
    expect(element.querySelector('.ui-sidebar-demo__state')?.textContent).toContain(
      'Drawer mobile: aberto',
    );

    fixture.destroy();
    restoreViewport();
  });
});
