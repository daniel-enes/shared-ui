import { TestBed } from '@angular/core/testing';
import { ThemeService } from '@daniel-enes/shared-ui';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
  let systemPrefersDark: boolean;
  let mediaQueryListener: EventListenerOrEventListenerObject | null;
  let matchMediaDescriptor: PropertyDescriptor | undefined;

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    systemPrefersDark = false;
    mediaQueryListener = null;
    matchMediaDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({
        media: '(prefers-color-scheme: dark)',
        onchange: null,
        get matches() {
          return systemPrefersDark;
        },
        addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
          mediaQueryListener = listener;
        },
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => true,
      }),
    });

    await configureApplication();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    restoreMatchMedia();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('data-bs-theme');
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the Component Lab header and all theme preferences', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const options = compiled.querySelectorAll<HTMLInputElement>(
      'input[name="lab-theme"]',
    );

    expect(compiled.querySelector('.lab-brand')?.textContent).toContain('Component Lab');
    expect(Array.from(options).map(option => option.value)).toEqual([
      'light',
      'dark',
      'system',
    ]);
    expect(
      Array.from(options).some(option => option.value === 'system' && option.checked),
    ).toBe(true);
    expect(compiled.getAttribute('data-bs-theme')).toBe('light');

    fixture.destroy();
  });

  it('uses the configured ThemeService for selection and persistence', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const service = TestBed.inject(ThemeService);
    const element = fixture.nativeElement as HTMLElement;
    const darkOption = element.querySelector<HTMLInputElement>(
      'input[name="lab-theme"][value="dark"]',
    );
    const systemOption = element.querySelector<HTMLInputElement>(
      'input[name="lab-theme"][value="system"]',
    );

    darkOption?.click();
    fixture.detectChanges();

    expect(service.selectedTheme()).toBe('dark');
    expect(localStorage.getItem('shared-ui-theme')).toBe('dark');
    expect(element.getAttribute('data-bs-theme')).toBe('dark');
    expect(darkOption?.checked).toBe(true);

    systemOption?.click();
    fixture.detectChanges();

    expect(service.selectedTheme()).toBe('system');
    expect(localStorage.getItem('shared-ui-theme')).toBeNull();
    expect(systemOption?.checked).toBe(true);

    fixture.destroy();
  });

  it('reflects system preference changes without changing the selected mode', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const service = TestBed.inject(ThemeService);
    const element = fixture.nativeElement as HTMLElement;
    const systemOption = element.querySelector<HTMLInputElement>(
      'input[name="lab-theme"][value="system"]',
    );

    systemPrefersDark = true;
    dispatchMediaChange();
    fixture.detectChanges();

    expect(service.selectedTheme()).toBe('system');
    expect(service.effectiveTheme()).toBe('dark');
    expect(element.getAttribute('data-bs-theme')).toBe('dark');
    expect(systemOption?.checked).toBe(true);

    fixture.destroy();
  });

  it('restores the selected preference when the application is recreated', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const darkOption = fixture.nativeElement.querySelector(
      'input[name="lab-theme"][value="dark"]',
    ) as HTMLInputElement;

    darkOption.click();
    fixture.detectChanges();
    fixture.destroy();
    TestBed.resetTestingModule();

    await configureApplication();

    const reloadedFixture = TestBed.createComponent(App);
    reloadedFixture.detectChanges();

    const service = TestBed.inject(ThemeService);
    const reloadedDarkOption = reloadedFixture.nativeElement.querySelector(
      'input[name="lab-theme"][value="dark"]',
    ) as HTMLInputElement;

    expect(service.selectedTheme()).toBe('dark');
    expect(reloadedDarkOption.checked).toBe(true);
    expect(reloadedFixture.nativeElement.getAttribute('data-bs-theme')).toBe('dark');

    reloadedFixture.destroy();
  });

  async function configureApplication(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: appConfig.providers,
    }).compileComponents();
  }

  function dispatchMediaChange(): void {
    const event = new Event('change');

    if (typeof mediaQueryListener === 'function') {
      mediaQueryListener(event);
    } else {
      mediaQueryListener?.handleEvent(event);
    }
  }

  function restoreMatchMedia(): void {
    if (matchMediaDescriptor) {
      Object.defineProperty(window, 'matchMedia', matchMediaDescriptor);
    } else {
      Reflect.deleteProperty(window, 'matchMedia');
    }
  }
});
