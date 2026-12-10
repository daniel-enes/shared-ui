import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  DestroyRef,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import type { Signal } from '@angular/core';
import { THEME_CONFIG } from './theme.config';
import type { EffectiveTheme, ThemePreference } from './theme.types';

const COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly config = inject(THEME_CONFIG);
  private readonly browserWindow = isPlatformBrowser(inject(PLATFORM_ID))
    ? this.document.defaultView
    : null;
  private readonly mediaQuery = this.createMediaQuery();
  private readonly systemTheme = signal<EffectiveTheme>(
    this.mediaQuery?.matches ? 'dark' : 'light',
  );
  private readonly selectedThemeState = signal<ThemePreference>(
    this.readStoredTheme(),
  );

  readonly selectedTheme: Signal<ThemePreference> =
    this.selectedThemeState.asReadonly();

  readonly effectiveTheme = computed<EffectiveTheme>(() => {
    const preference = this.selectedTheme();
    return preference === 'system' ? this.systemTheme() : preference;
  });

  private readonly onSystemPreferenceChange = (): void => {
    this.systemTheme.set(this.mediaQuery?.matches ? 'dark' : 'light');
    this.applyEffectiveTheme();
  };

  private readonly onStorage = (event: StorageEvent): void => {
    if (event.key !== this.config.storageKey) {
      return;
    }

    if (event.newValue === null) {
      this.updateSelectedTheme('system');
      return;
    }

    if (isThemePreference(event.newValue)) {
      this.updateSelectedTheme(event.newValue);
    }
  };

  constructor() {
    const mediaQuery = this.mediaQuery;

    if (
      mediaQuery &&
      typeof mediaQuery.addEventListener === 'function' &&
      typeof mediaQuery.removeEventListener === 'function'
    ) {
      mediaQuery.addEventListener('change', this.onSystemPreferenceChange);
      this.destroyRef.onDestroy(() => {
        mediaQuery.removeEventListener('change', this.onSystemPreferenceChange);
      });
    }

    const view = this.browserWindow;

    if (
      view &&
      typeof view.addEventListener === 'function' &&
      typeof view.removeEventListener === 'function'
    ) {
      view.addEventListener('storage', this.onStorage);
      this.destroyRef.onDestroy(() => {
        view.removeEventListener('storage', this.onStorage);
      });
    }

    this.applyEffectiveTheme();
  }

  setTheme(theme: ThemePreference): void {
    this.updateSelectedTheme(theme);

    const storage = this.getStorage();

    if (!storage) {
      return;
    }

    try {
      if (theme === 'system') {
        storage.removeItem(this.config.storageKey);
      } else {
        storage.setItem(this.config.storageKey, theme);
      }
    } catch (error) {
      this.reportStorageError(theme === 'system' ? 'remove' : 'write', error);
    }
  }

  private createMediaQuery(): MediaQueryList | null {
    const view = this.browserWindow;

    if (!view || typeof view.matchMedia !== 'function') {
      return null;
    }

    try {
      return view.matchMedia(COLOR_SCHEME_QUERY);
    } catch (error) {
      console.warn('ThemeService could not access the system color-scheme preference.', error);
      return null;
    }
  }

  private readStoredTheme(): ThemePreference {
    const storage = this.getStorage();

    if (!storage) {
      return 'system';
    }

    try {
      const storedTheme = storage.getItem(this.config.storageKey);
      return isThemePreference(storedTheme) ? storedTheme : 'system';
    } catch (error) {
      this.reportStorageError('read', error);
      return 'system';
    }
  }

  private getStorage(): Storage | null {
    const view = this.browserWindow;

    if (!view) {
      return null;
    }

    try {
      return view.localStorage ?? null;
    } catch (error) {
      this.reportStorageError('access', error);
      return null;
    }
  }

  private updateSelectedTheme(theme: ThemePreference): void {
    this.selectedThemeState.set(theme);
    this.applyEffectiveTheme();
  }

  private applyEffectiveTheme(): void {
    const documentElement = this.document.documentElement;

    if (documentElement) {
      documentElement.setAttribute(
        this.config.documentAttribute,
        this.effectiveTheme(),
      );
    }
  }

  private reportStorageError(
    operation: 'access' | 'read' | 'write' | 'remove',
    error: unknown,
  ): void {
    console.warn(
      `ThemeService could not ${operation} the theme preference in localStorage.`,
      error,
    );
  }
}

function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}
