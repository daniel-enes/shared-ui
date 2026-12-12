# Exemplo: configuração personalizada e estilos

Use um único objeto `ThemeConfig` em `provideTheme()` e
`initializeTheme()`. O atributo personalizado permite que os estilos da
aplicação respondam ao tema efetivo aplicado pelo serviço.

## Configuração compartilhada

Em `src/app/config/theme-config.ts`:

```ts
import type { ThemeConfig } from '@daniel-enes/shared-ui';

export const themeConfig: ThemeConfig = {
  storageKey: 'portal-theme',
  documentAttribute: 'data-color-scheme',
};
```

Em `src/app/app.config.ts`:

```ts
import { provideTheme } from '@daniel-enes/shared-ui';
import { themeConfig } from './config/theme-config';

export const appConfig = {
  providers: [provideTheme(themeConfig)],
};
```

Em `src/main.ts`, antes do bootstrap:

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { initializeTheme } from '@daniel-enes/shared-ui';
import { appConfig } from './app/app.config';
import { themeConfig } from './app/config/theme-config';
import { App } from './app/app';

initializeTheme(themeConfig);
bootstrapApplication(App, appConfig);
```

## Estilos do consumidor

```scss
:root {
  color-scheme: light;
  --portal-surface: #ffffff;
  --portal-text: #212529;
}

:root[data-color-scheme='dark'] {
  color-scheme: dark;
  --portal-surface: #1c1f23;
  --portal-text: #e9ecef;
}

body {
  background: var(--portal-surface);
  color: var(--portal-text);
}
```

O serviço escreve somente o valor efetivo no atributo configurado. A aplicação
define os tokens, cores e demais regras visuais; `ThemeConfig` não carrega uma
paleta.
