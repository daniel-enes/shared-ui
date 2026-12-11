import { resolveThemeConfig } from './theme.config';
import type { ThemeConfig } from './theme.config';
import type { EffectiveTheme, ThemePreference } from './theme.types';
import {
  COLOR_SCHEME_QUERY,
  normalizeThemePreference,
  resolveEffectiveTheme,
  resolveSystemTheme,
} from './theme.utils';

/**
 * Applies the persisted or system-derived theme before Angular bootstraps.
 *
 * Call this synchronously in `main.ts` before `bootstrapApplication`, and pass
 * the same configuration to `provideTheme`:
 *
 * ```ts
 * import { bootstrapApplication } from '@angular/platform-browser';
 * import { initializeTheme, provideTheme } from '@daniel-enes/shared-ui';
 * import { App } from './app/app';
 *
 * const themeConfig = {
 *   storageKey: 'application-theme',
 *   documentAttribute: 'data-theme',
 * };
 *
 * initializeTheme(themeConfig);
 * bootstrapApplication(App, {
 *   providers: [provideTheme(themeConfig)],
 * });
 * ```
 *
 * This runs after the application JavaScript has loaded. Applications that must
 * set the attribute before the browser can paint need a synchronous script in
 * the HTML head; this function does not inject or generate that script.
 */
export function initializeTheme(config?: ThemeConfig): void {
  if (typeof document === 'undefined') {
    return;
  }

  const documentElement = document.documentElement;

  if (!documentElement) {
    return;
  }

  const resolvedConfig = resolveThemeConfig(config);
  const preference = readStoredPreference(resolvedConfig.storageKey);
  const systemTheme =
    preference === 'system' ? readSystemTheme() : 'light';
  const effectiveTheme = resolveEffectiveTheme(preference, systemTheme);

  documentElement.setAttribute(resolvedConfig.documentAttribute, effectiveTheme);
}

function readStoredPreference(storageKey: string): ThemePreference {
  if (typeof window === 'undefined') {
    return 'system';
  }

  try {
    const storage = window.localStorage;

    if (!storage || typeof storage.getItem !== 'function') {
      return 'system';
    }

    return normalizeThemePreference(storage.getItem(storageKey));
  } catch (error) {
    console.warn('Theme initialization could not read the stored preference.', error);
    return 'system';
  }
}

function readSystemTheme(): EffectiveTheme {
  if (typeof window === 'undefined') {
    return 'light';
  }

  try {
    if (typeof window.matchMedia !== 'function') {
      return 'light';
    }

    return resolveSystemTheme(window.matchMedia(COLOR_SCHEME_QUERY).matches);
  } catch (error) {
    console.warn('Theme initialization could not read the system color-scheme preference.', error);
    return 'light';
  }
}
