import { initializeTheme } from './theme-initializer';

describe('initializeTheme', () => {
  let systemPrefersDark: boolean;
  let matchMediaError: Error | null;
  let matchMediaDescriptor: PropertyDescriptor | undefined;
  let localStorageDescriptor: PropertyDescriptor | undefined;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('color-mode');
    systemPrefersDark = false;
    matchMediaError = null;
    matchMediaDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');
    localStorageDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => {
        if (matchMediaError) {
          throw matchMediaError;
        }

        return { matches: systemPrefersDark };
      },
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    restoreWindowProperty('matchMedia', matchMediaDescriptor);
    restoreWindowProperty('localStorage', localStorageDescriptor);
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.removeAttribute('color-mode');
  });

  it.each(['light', 'dark'] as const)(
    'applies a persisted %s preference',
    preference => {
      localStorage.setItem('shared-ui-theme', preference);

      initializeTheme();

      expect(document.documentElement.getAttribute('data-theme')).toBe(preference);
    },
  );

  it.each([
    { systemPrefersDark: false, expectedTheme: 'light' },
    { systemPrefersDark: true, expectedTheme: 'dark' },
  ])(
    'uses the system preference when none is stored',
    ({ systemPrefersDark: prefersDark, expectedTheme }) => {
      systemPrefersDark = prefersDark;

      initializeTheme();

      expect(document.documentElement.getAttribute('data-theme')).toBe(expectedTheme);
    },
  );

  it('uses the system preference for a stored system mode without applying system', () => {
    localStorage.setItem('shared-ui-theme', 'system');
    systemPrefersDark = true;

    initializeTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).not.toBe('system');
  });

  it('treats an invalid stored preference as system', () => {
    localStorage.setItem('shared-ui-theme', 'sepia');
    systemPrefersDark = true;

    initializeTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('uses the configured storage key and document attribute', () => {
    localStorage.setItem('application-theme', 'dark');

    initializeTheme({
      storageKey: 'application-theme',
      documentAttribute: 'color-mode',
    });

    expect(document.documentElement.getAttribute('color-mode')).toBe('dark');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('falls back to light when matchMedia is unavailable', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: undefined,
    });

    initializeTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('continues when localStorage is unavailable', () => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: undefined,
    });
    systemPrefersDark = true;

    initializeTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('falls back to the system preference when reading storage throws', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });
    systemPrefersDark = true;

    initializeTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(warning).toHaveBeenCalled();
  });

  it('falls back to light when matchMedia throws', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    matchMediaError = new Error('matchMedia is unavailable');

    initializeTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(warning).toHaveBeenCalled();
  });

  it('falls back to light when window is unavailable', () => {
    vi.stubGlobal('window', undefined);

    initializeTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('does not access the DOM when document is unavailable', () => {
    vi.stubGlobal('document', undefined);

    expect(() => initializeTheme()).not.toThrow();
  });

  function restoreWindowProperty(
    property: 'matchMedia' | 'localStorage',
    descriptor: PropertyDescriptor | undefined,
  ): void {
    if (descriptor) {
      Object.defineProperty(window, property, descriptor);
    } else {
      Reflect.deleteProperty(window, property);
    }
  }
});
