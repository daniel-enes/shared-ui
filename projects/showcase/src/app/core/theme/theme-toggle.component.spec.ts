import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideTheme, ThemeService } from 'shared-ui';
import { showcaseTranslocoTestingModule } from '../../../../testing/transloco-testing';
import { ThemeToggleComponent } from './theme-toggle.component';

describe('ThemeToggleComponent', () => {
  let fixture: ComponentFixture<ThemeToggleComponent>;
  let themeService: ThemeService;
  let transloco: TranslocoService;
  let systemPrefersDark: boolean;
  let mediaQueryListeners: Array<EventListenerOrEventListenerObject>;
  let matchMediaDescriptor: PropertyDescriptor | undefined;

  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    systemPrefersDark = false;
    mediaQueryListeners = [];
    matchMediaDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => ({
        media: '(prefers-color-scheme: dark)',
        onchange: null,
        get matches() {
          return systemPrefersDark;
        },
        addEventListener: (
          _type: string,
          listener: EventListenerOrEventListenerObject,
        ) => {
          mediaQueryListeners.push(listener);
        },
        removeEventListener: (
          _type: string,
          listener: EventListenerOrEventListenerObject,
        ) => {
          mediaQueryListeners = mediaQueryListeners.filter(
            registered => registered !== listener,
          );
        },
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => true,
      }),
    });

    await TestBed.configureTestingModule({
      imports: [ThemeToggleComponent, showcaseTranslocoTestingModule()],
      providers: [provideTheme()],
    }).compileComponents();

    themeService = TestBed.inject(ThemeService);
    transloco = TestBed.inject(TranslocoService);
    fixture = TestBed.createComponent(ThemeToggleComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();

    if (matchMediaDescriptor) {
      Object.defineProperty(window, 'matchMedia', matchMediaDescriptor);
    } else {
      Reflect.deleteProperty(window, 'matchMedia');
    }

    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('cycles selected preferences and exposes the current state accessibly', () => {
    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(themeService.selectedTheme()).toBe('system');
    expect(button.querySelector('.theme-toggle__label')?.textContent?.trim()).toBe(
      'System',
    );
    expect(button.getAttribute('aria-label')).toBe(
      'Selected preference: System. Effective appearance: Light. Activate to select Light.',
    );

    button.click();
    fixture.detectChanges();

    expect(themeService.selectedTheme()).toBe('light');
    expect(localStorage.getItem('shared-ui-theme')).toBe('light');
    expect(button.querySelector('.theme-toggle__label')?.textContent?.trim()).toBe(
      'Light',
    );

    button.click();
    fixture.detectChanges();

    expect(themeService.selectedTheme()).toBe('dark');
    expect(localStorage.getItem('shared-ui-theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(button.querySelector('.theme-toggle__label')?.textContent?.trim()).toBe(
      'Dark',
    );
    expect(button.querySelector('.bi-sun-fill')).toBeTruthy();

    button.click();
    fixture.detectChanges();

    expect(themeService.selectedTheme()).toBe('system');
    expect(localStorage.getItem('shared-ui-theme')).toBeNull();
    expect(button.getAttribute('aria-label')).toContain('Selected preference: System.');
  });

  it('updates the visible icon from the effective theme while System stays selected', () => {
    systemPrefersDark = true;
    notifySystemPreferenceChange();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(themeService.selectedTheme()).toBe('system');
    expect(themeService.effectiveTheme()).toBe('dark');
    expect(button.querySelector('.theme-toggle__label')?.textContent?.trim()).toBe(
      'System',
    );
    expect(button.querySelector('.bi-sun-fill')).toBeTruthy();
    expect(button.getAttribute('aria-label')).toContain('System. Effective appearance: Dark.');
  });

  it('updates the theme control label when the active translation changes', () => {
    transloco.setActiveLang('pt-BR');
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(button.querySelector('.theme-toggle__label')?.textContent?.trim()).toBe(
      'Sistema',
    );
    expect(button.getAttribute('aria-label')).toContain('Preferência selecionada: Sistema.');
    expect(button.getAttribute('title')).toBe(button.getAttribute('aria-label'));
  });

  function notifySystemPreferenceChange(): void {
    const event = new Event('change');

    for (const listener of mediaQueryListeners) {
      if (typeof listener === 'function') {
        listener(event);
      } else {
        listener.handleEvent(event);
      }
    }
  }
});
