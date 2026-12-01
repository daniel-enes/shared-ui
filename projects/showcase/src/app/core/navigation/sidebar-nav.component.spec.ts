import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingHarness, RouterTestingModule } from '@angular/router/testing';
import { TranslocoService } from '@jsverse/transloco';

import { SidebarNavComponent } from './sidebar-nav.component';
import { showcaseTranslocoTestingModule } from '../../../../testing/transloco-testing';

@Component({
  standalone: true,
  imports: [SidebarNavComponent],
  template: '<app-sidebar-nav />',
})
class TestSidebarRouteComponent {}

describe('SidebarNavComponent', () => {

  let component: SidebarNavComponent;
  let fixture: ComponentFixture<SidebarNavComponent>;
  let transloco: TranslocoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SidebarNavComponent,
        RouterTestingModule.withRoutes([
          {
            path: '**',
            component: TestSidebarRouteComponent,
          },
        ]),
        showcaseTranslocoTestingModule(),
      ],
    }).compileComponents();

    transloco = TestBed.inject(TranslocoService);
    fixture = TestBed.createComponent(SidebarNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize currentLang from transloco', () => {
    expect(component.currentLang()).toBe('en');
  });

  it('should update currentLang when Transloco changes language', () => {
    transloco.setActiveLang('pt-BR');
    fixture.detectChanges();

    expect(component.currentLang()).toBe('pt-BR');
  });

  it('should generate links with current language', () => {
    expect(component.linkFor('getting-started/introduction')).toBe('/en/docs/getting-started/introduction');

    transloco.setActiveLang('pt-BR');
    fixture.detectChanges();

    expect(component.linkFor('getting-started/introduction')).toBe('/pt-BR/docs/getting-started/introduction');
  });

  it('should translate nav item labels after changing language', () => {
    expect(component.getLabel('nav.introduction')).toBe('Introduction');

    transloco.setActiveLang('pt-BR');
    fixture.detectChanges();

    expect(component.getLabel('nav.introduction')).toBe('Introdução');
  });

  it('should keep sidebar language after route change (simulated)', () => {
    expect(component.linkFor('components/forms/form-input')).toBe('/en/docs/components/forms/form-input');

    transloco.setActiveLang('pt-BR');
    fixture.detectChanges();

    expect(component.linkFor('components/forms/form-input')).toBe('/pt-BR/docs/components/forms/form-input');
    expect(component.linkFor('getting-started/installation')).toBe('/pt-BR/docs/getting-started/installation');
  });

  it('should toggle groups without mutating the navigation data', () => {
    const components = component.navItems.find(item => item.label === 'nav.components')!;
    const buttons = components.children!.find(item => item.label === 'nav.buttons')!;
    const originalChildren = components.children;

    expect(component.isExpanded(components)).toBe(true);
    component.toggleChildren(components);
    expect(component.isExpanded(components)).toBe(false);
    expect(components.children).toBe(originalChildren);

    component.toggleChildren(components);
    expect(component.isExpanded(components)).toBe(true);

    component.toggleChildren(buttons);
    expect(component.isExpanded(buttons)).toBe(false);
    component.toggleChildren(buttons);
    expect(component.isExpanded(buttons)).toBe(true);
  });

  it('should mark the active route and expand its groups across language-prefixed routes', async () => {
    const harness = await RouterTestingHarness.create('/en/docs/getting-started/introduction');
    const sidebarElement = harness.routeDebugElement?.query(By.directive(SidebarNavComponent));
    const routedSidebar = sidebarElement?.componentInstance as SidebarNavComponent;
    const components = routedSidebar.navItems.find(item => item.label === 'nav.components')!;
    const buttons = components.children!.find(item => item.label === 'nav.buttons')!;

    routedSidebar.toggleChildren(components);
    routedSidebar.toggleChildren(buttons);
    transloco.setActiveLang('pt-BR');

    await harness.navigateByUrl(
      '/pt-BR/docs/components/buttons/uibutton',
      TestSidebarRouteComponent
    );
    await harness.fixture.whenStable();
    harness.detectChanges();

    const activeSidebarElement = harness.routeDebugElement?.query(By.directive(SidebarNavComponent));
    const activeSidebar = activeSidebarElement?.componentInstance as SidebarNavComponent;
    const activeLink = harness.routeNativeElement?.querySelector(
      'a[href="/pt-BR/docs/components/buttons/uibutton"]'
    );

    expect(activeSidebar).toBe(routedSidebar);
    expect(activeLink?.classList.contains('docs-sidebar__link--active')).toBe(true);
    expect(activeSidebar.isExpanded(components)).toBe(true);
    expect(activeSidebar.isExpanded(buttons)).toBe(true);
  });
});
