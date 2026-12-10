import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTheme, ThemeService } from 'shared-ui';

import { App } from './app';
import { routes } from './app.routes';
import { showcaseTranslocoTestingModule } from '../../testing/transloco-testing';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');

    await TestBed.configureTestingModule({
      imports: [App, showcaseTranslocoTestingModule()],
      providers: [
        provideRouter(routes),
        provideTheme(),
      ],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render docs layout component', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-docs-layout')).toBeTruthy();
  });

  it('should use the shared theme service in the documentation shell', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const themeService = TestBed.inject(ThemeService);
    expect(themeService.selectedTheme()).toBe('system');

    themeService.setTheme('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    fixture.destroy();
  });
});
