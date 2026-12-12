# Exemplo: seletor de tema com Signals

O seletor é interface da aplicação consumidora. Este exemplo usa radios nativos
e delega a persistência e a resolução ao `ThemeService`.

## Componente

```ts
import { Component, inject } from '@angular/core';
import { ThemeService } from '@daniel-enes/shared-ui';
import type { ThemePreference } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-theme-selector',
  standalone: true,
  templateUrl: './theme-selector.html',
})
export class ThemeSelector {
  private readonly themeService = inject(ThemeService);

  readonly selectedTheme = this.themeService.selectedTheme;
  readonly effectiveTheme = this.themeService.effectiveTheme;
  readonly preferences: readonly ThemePreference[] = [
    'system',
    'light',
    'dark',
  ];

  setTheme(theme: ThemePreference): void {
    this.themeService.setTheme(theme);
  }
}
```

## Template

```html
<fieldset>
  <legend>Tema</legend>

  @for (preference of preferences; track preference) {
    <label>
      <input
        type="radio"
        name="theme-preference"
        [value]="preference"
        [checked]="selectedTheme() === preference"
        (change)="setTheme(preference)"
      />
      {{ preference }}
    </label>
  }
</fieldset>

<p>Tema aplicado: {{ effectiveTheme() }}</p>
```

O estado selecionado acompanha a preferência (`system`, `light` ou `dark`).
Quando `system` está selecionado, mudanças do sistema podem alterar
`effectiveTheme()` sem alterar `selectedTheme()`.
