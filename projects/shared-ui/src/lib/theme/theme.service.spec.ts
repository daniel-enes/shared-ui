import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import type { EnvironmentProviders, Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTheme } from './theme.config';
import type { ThemeConfig } from './theme.config';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  const defaultStorageKey = 'shared-ui-theme';

  let systemMatchesDark: boolean;
  let mediaQueryListener: EventListenerOrEventListenerObject | null;
  let mediaQuery: MediaQueryList;
  let matchMediaMock: ReturnType<typeof vi.fn>;
  let matchMediaDescriptor: PropertyDescriptor | undefined;
  let localStorageDescriptor: PropertyDescriptor | undefined;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    systemMatchesDark = false;
    mediaQueryListener = null;
    matchMediaDescriptor = Object.getOwnPropertyDescriptor(window, 'matchMedia');
    localStorageDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');

    mediaQuery = {
      media: '(prefers-color-scheme: dark)',
      onchange: null,
      get matches() {
        return systemMatchesDark;
      },
      addEventListener: vi.fn(
        (_type: string, listener: EventListenerOrEventListenerObject) => {
          mediaQueryListener = listener;
        },
      ),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(() => true),
    } as unknown as MediaQueryList;

    matchMediaMock = vi.fn(() => mediaQuery);
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: matchMediaMock,
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    restoreWindowProperty('matchMedia', matchMediaDescriptor);
    restoreWindowProperty('localStorage', localStorageDescriptor);
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('starts in system mode and applies the current system preference', () => {
    systemMatchesDark = true;
    const service = createService();

    expect(service.selectedTheme()).toBe('system');
    expect(service.effectiveTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it.each(['system', 'light', 'dark'] as const)(
    'restores the valid stored preference %s',
    preference => {
      localStorage.setItem(defaultStorageKey, preference);
      const service = createService();

      expect(service.selectedTheme()).toBe(preference);
      expect(document.documentElement.getAttribute('data-theme')).toBe(
        preference === 'system' ? 'light' : preference,
      );
    },
  );

  it('exposes the selected preference as a read-only signal', () => {
    const service = createService();

    expect('set' in service.selectedTheme).toBe(false);
  });

  it.each(['light', 'dark'] as const)(
    'sets and persists the explicit %s preference',
    preference => {
      const service = createService();

      service.setTheme(preference);

      expect(service.selectedTheme()).toBe(preference);
      expect(service.effectiveTheme()).toBe(preference);
      expect(localStorage.getItem(defaultStorageKey)).toBe(preference);
      expect(document.documentElement.getAttribute('data-theme')).toBe(preference);
    },
  );

  it('removes the stored preference when selecting system', () => {
    localStorage.setItem(defaultStorageKey, 'dark');
    const service = createService();
    systemMatchesDark = false;

    service.setTheme('system');

    expect(service.selectedTheme()).toBe('system');
    expect(service.effectiveTheme()).toBe('light');
    expect(localStorage.getItem(defaultStorageKey)).toBeNull();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('updates the effective theme when the system preference changes in system mode', () => {
    const service = createService();

    systemMatchesDark = true;
    dispatchMediaChange();

    expect(service.selectedTheme()).toBe('system');
    expect(service.effectiveTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('does not override explicit preferences when the system preference changes', () => {
    const service = createService();
    service.setTheme('light');

    systemMatchesDark = true;
    dispatchMediaChange();

    expect(service.selectedTheme()).toBe('light');
    expect(service.effectiveTheme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    service.setTheme('dark');
    systemMatchesDark = false;
    dispatchMediaChange();

    expect(service.selectedTheme()).toBe('dark');
    expect(service.effectiveTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('updates from valid storage events without writing back to storage', () => {
    const service = createService();
    const setItem = vi.spyOn(Storage.prototype, 'setItem');

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: defaultStorageKey,
        newValue: 'dark',
      }),
    );

    expect(service.selectedTheme()).toBe('dark');
    expect(service.effectiveTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(setItem).not.toHaveBeenCalled();
  });

  it('returns to system mode when another tab removes the preference', () => {
    const service = createService();
    service.setTheme('dark');
    systemMatchesDark = false;
    const removeItem = vi.spyOn(Storage.prototype, 'removeItem');

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: defaultStorageKey,
        oldValue: 'dark',
        newValue: null,
      }),
    );

    expect(service.selectedTheme()).toBe('system');
    expect(service.effectiveTheme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(removeItem).not.toHaveBeenCalled();
  });

  it('ignores storage events with another key or an invalid preference', () => {
    const service = createService();

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'other-theme',
        newValue: 'dark',
      }),
    );
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: defaultStorageKey,
        newValue: 'sepia',
      }),
    );

    expect(service.selectedTheme()).toBe('system');
    expect(service.effectiveTheme()).toBe('light');
  });

  it('uses the configured storage key and document attribute', () => {
    const config: ThemeConfig = {
      storageKey: 'application-theme',
      documentAttribute: 'color-mode',
    };
    localStorage.setItem('application-theme', 'light');

    const service = createService(config);

    expect(service.selectedTheme()).toBe('light');
    expect(document.documentElement.getAttribute('color-mode')).toBe('light');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: defaultStorageKey,
        newValue: 'dark',
      }),
    );
    expect(service.selectedTheme()).toBe('light');

    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'application-theme',
        newValue: 'dark',
      }),
    );
    expect(service.selectedTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('color-mode')).toBe('dark');

    service.setTheme('dark');

    expect(localStorage.getItem('application-theme')).toBe('dark');
    expect(document.documentElement.getAttribute('color-mode')).toBe('dark');
  });

  it('defaults to system for an invalid stored preference', () => {
    localStorage.setItem(defaultStorageKey, 'sepia');
    const service = createService();

    expect(service.selectedTheme()).toBe('system');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('falls back to light when matchMedia is unavailable', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: undefined,
    });

    const service = createService();

    expect(service.selectedTheme()).toBe('system');
    expect(service.effectiveTheme()).toBe('light');
  });

  it('does not use browser APIs when running on the server', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem');
    const service = createService(undefined, 'server');

    expect(matchMediaMock).not.toHaveBeenCalled();
    expect(getItem).not.toHaveBeenCalled();
    expect(service.selectedTheme()).toBe('system');
    expect(service.effectiveTheme()).toBe('light');
  });

  it('handles a document without a browser window', () => {
    const detachedDocument = document.implementation.createHTMLDocument('detached');
    const service = createService(undefined, 'browser', detachedDocument);

    expect(matchMediaMock).not.toHaveBeenCalled();
    expect(service.selectedTheme()).toBe('system');
    expect(detachedDocument.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('does not require a document element to initialize', () => {
    const documentWithoutRoot = {
      defaultView: null,
      documentElement: null,
    } as unknown as Document;
    const service = createService(undefined, 'server', documentWithoutRoot);

    expect(service.selectedTheme()).toBe('system');
    expect(service.effectiveTheme()).toBe('light');
  });

  it('keeps state changes when accessing localStorage throws', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('Storage is unavailable');
      },
    });

    const service = createService();
    service.setTheme('dark');

    expect(service.selectedTheme()).toBe('dark');
    expect(service.effectiveTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(warning).toHaveBeenCalled();
  });

  it('falls back to system and continues updating memory when storage access fails', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });

    const service = createService();
    expect(service.selectedTheme()).toBe('system');

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });
    service.setTheme('dark');

    expect(service.selectedTheme()).toBe('dark');
    expect(service.effectiveTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(warning).toHaveBeenCalled();
  });

  it('continues updating memory when removing a stored preference fails', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const service = createService();
    service.setTheme('dark');

    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });
    service.setTheme('system');

    expect(service.selectedTheme()).toBe('system');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(warning).toHaveBeenCalled();
  });

  it('removes media-query and storage listeners when its injector is destroyed', () => {
    const removeWindowListener = vi.spyOn(window, 'removeEventListener');
    const removeMediaQueryListener = vi.spyOn(mediaQuery, 'removeEventListener');

    createService();
    TestBed.resetTestingModule();

    expect(removeWindowListener).toHaveBeenCalledWith(
      'storage',
      expect.any(Function),
    );
    expect(removeMediaQueryListener).toHaveBeenCalledWith(
      'change',
      expect.any(Function),
    );
  });

  function createService(
    config?: ThemeConfig,
    platformId = 'browser',
    documentOverride?: Document,
  ): ThemeService {
    const providers: Array<Provider | EnvironmentProviders> = [
      { provide: PLATFORM_ID, useValue: platformId },
    ];

    if (documentOverride) {
      providers.push({ provide: DOCUMENT, useValue: documentOverride });
    }

    if (config) {
      providers.push(provideTheme(config));
    }

    TestBed.configureTestingModule({ providers });
    return TestBed.inject(ThemeService);
  }

  function dispatchMediaChange(): void {
    const event = new Event('change');

    if (typeof mediaQueryListener === 'function') {
      mediaQueryListener(event);
    } else {
      mediaQueryListener?.handleEvent(event);
    }
  }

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
