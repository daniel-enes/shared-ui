# Configure and consume themes

Use the same `ThemeConfig` for initialization and the provider. The service
owns preference resolution and persistence; the consumer owns the control and
the palette.

```ts
// main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import {
  initializeTheme,
  provideTheme,
  type ThemeConfig,
} from '@daniel-enes/shared-ui';
import { App } from './app';

const themeConfig: ThemeConfig = {
  storageKey: 'example-theme',
  documentAttribute: 'data-theme',
};

initializeTheme(themeConfig);
bootstrapApplication(App, {
  providers: [provideTheme(themeConfig)],
});
```

```ts
// theme-picker.ts
import { Component, inject } from '@angular/core';
import { ThemeService } from '@daniel-enes/shared-ui';
import type { ThemePreference } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-theme-picker',
  standalone: true,
  template: `
    <fieldset>
      <legend>Color theme</legend>
      @for (theme of preferences; track theme) {
        <label>
          <input
            type="radio"
            name="theme"
            [value]="theme"
            [checked]="selectedTheme() === theme"
            (change)="setTheme(theme)"
          />
          {{ theme }}
        </label>
      }
    </fieldset>
    <p>Effective theme: {{ effectiveTheme() }}</p>
  `,
})
export class ThemePicker {
  private readonly themeService = inject(ThemeService);
  readonly selectedTheme = this.themeService.selectedTheme;
  readonly effectiveTheme = this.themeService.effectiveTheme;
  readonly preferences: readonly ThemePreference[] = ['system', 'light', 'dark'];

  setTheme(theme: ThemePreference): void {
    this.themeService.setTheme(theme);
  }
}
```

The bootstrap `App` can import and render the picker:

```ts
import { Component } from '@angular/core';
import { ThemePicker } from './theme-picker';

@Component({
  standalone: true,
  imports: [ThemePicker],
  template: '<app-theme-picker />',
})
export class App {}
```

Define consumer CSS that responds to the configured attribute, for example
`:root[data-theme='dark']`. `initializeTheme()` runs after application
JavaScript loads and does not guarantee an update before first paint.
