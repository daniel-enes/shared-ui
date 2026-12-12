# Exemplo: inicialização antes do bootstrap

`initializeTheme()` lê a preferência persistida ou a preferência atual do
sistema e aplica o tema efetivo ao atributo configurado antes que o Angular
inicie. A chamada é síncrona e deve receber a mesma configuração usada por
`provideTheme()`.

## `app.config.ts`

```ts
import { ApplicationConfig } from '@angular/core';
import { provideTheme } from '@daniel-enes/shared-ui';

export const appConfig: ApplicationConfig = {
  providers: [provideTheme()],
};
```

## `main.ts`

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { initializeTheme } from '@daniel-enes/shared-ui';
import { appConfig } from './app/app.config';
import { App } from './app/app';

initializeTheme();

bootstrapApplication(App, appConfig).catch(error => {
  console.error(error);
});
```

Essa sequência evita esperar pela criação do `ThemeService` para aplicar o
atributo, mas só executa depois que o JavaScript da aplicação foi carregado.
Portanto, não garante que o tema esteja aplicado antes da primeira pintura e
não garante ausência de flash visual. Uma exigência de aplicação anterior à
pintura precisa ser tratada separadamente pela aplicação; a biblioteca não
injeta um inicializador no `<head>`.
