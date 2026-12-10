import type { EffectiveTheme, ThemePreference } from './theme.types';

export const COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function normalizeThemePreference(value: unknown): ThemePreference {
  return isThemePreference(value) ? value : 'system';
}

export function resolveEffectiveTheme(
  preference: ThemePreference,
  systemTheme: EffectiveTheme,
): EffectiveTheme {
  return preference === 'system' ? systemTheme : preference;
}

export function resolveSystemTheme(
  prefersDark: boolean | null | undefined,
): EffectiveTheme {
  return prefersDark ? 'dark' : 'light';
}
