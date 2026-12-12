# Theme management

Shared-UI manages theme preference and applies the effective theme to a
document attribute. It does not provide a color palette, CSS tokens, or a
theme-toggle component; those belong to the consumer.

Import `provideTheme`, `initializeTheme`, and `ThemeService` from the package
root. `ThemePreference` is `'system' | 'light' | 'dark'`;
`EffectiveTheme` is `'light' | 'dark'`.

## Configuration and service

`ThemeConfig` has two optional properties:

- `storageKey`, default `'shared-ui-theme'`.
- `documentAttribute`, default `'data-theme'`.

Register `provideTheme(config?)` in application providers. Inject
`ThemeService`; `selectedTheme` is a readonly signal of the selected
preference, `effectiveTheme` is a readonly signal of the resolved theme, and
`setTheme(theme)` updates it.

Explicit `light` and `dark` choices are persisted to local storage.
`setTheme('system')` removes the configured key. While in system mode, the
service observes system color-scheme changes. Storage events synchronize
preferences across tabs. The service writes the effective value (`light` or
`dark`) to the configured attribute on `document.documentElement`.

The application must define CSS that responds to that attribute and provide
appropriate colors and contrast. The service does not style components.

## Initialization timing

Call `initializeTheme(config?)` synchronously before
`bootstrapApplication()`, and use the same config with `provideTheme()`.
This runs after the application's JavaScript has loaded and does not guarantee
that the attribute is set before first paint or prevent a flash of the wrong
theme. Do not claim complete SSR or hydration support without version-specific
evidence.

See the [theme setup example](../examples/theme-setup.md).
