import { InjectionToken, makeEnvironmentProviders } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';

export interface ThemeConfig {
  storageKey?: string;
  documentAttribute?: string;
}

type ResolvedThemeConfig = Required<ThemeConfig>;

const DEFAULT_THEME_CONFIG: ResolvedThemeConfig = {
  storageKey: 'shared-ui-theme',
  documentAttribute: 'data-theme',
};

export function resolveThemeConfig(config: ThemeConfig = {}): ResolvedThemeConfig {
  return {
    storageKey: config.storageKey ?? DEFAULT_THEME_CONFIG.storageKey,
    documentAttribute:
      config.documentAttribute ?? DEFAULT_THEME_CONFIG.documentAttribute,
  };
}

export const THEME_CONFIG = new InjectionToken<ResolvedThemeConfig>('UI_THEME_CONFIG', {
  providedIn: 'root',
  factory: () => ({ ...DEFAULT_THEME_CONFIG }),
});

export function provideTheme(config: ThemeConfig = {}): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: THEME_CONFIG,
      useValue: resolveThemeConfig(config),
    },
  ]);
}
