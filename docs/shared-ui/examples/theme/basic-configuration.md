# Exemplo: configuração básica

Este exemplo registra `provideTheme()`, injeta `ThemeService` e apresenta a
preferência selecionada separadamente do tema efetivo aplicado.

## Configuração da aplicação

```ts
import { ApplicationConfig } from '@angular/core';
import { provideTheme } from '@daniel-enes/shared-ui';

export const appConfig: ApplicationConfig = {
  providers: [provideTheme()],
};
```

## Componente consumidor

```ts
import { Component, inject } from '@angular/core';
import { ThemeService } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-theme-status',
  standalone: true,
  template: `
    <p>Preferência selecionada: {{ selectedTheme() }}</p>
    <p>Tema efetivo: {{ effectiveTheme() }}</p>
  `,
})
export class ThemeStatus {
  private readonly themeService = inject(ThemeService);

  readonly selectedTheme = this.themeService.selectedTheme;
  readonly effectiveTheme = this.themeService.effectiveTheme;
}
```

`selectedTheme()` pode continuar sendo `'system'`, enquanto `effectiveTheme()`
indica `'light'` ou `'dark'`. A aplicação pode usar esses signals para
apresentar a seleção e o resultado atual sem duplicar a resolução de
preferência.
