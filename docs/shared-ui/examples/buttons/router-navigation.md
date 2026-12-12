# Exemplo: links com Angular Router

`UiButtonLink` renderiza uma âncora com `RouterLink`. A aplicação consumidora
define as rotas e registra o Router; este exemplo usa destinos em string e em
array, além de parâmetros, fragmento, substituição de histórico e alvo
explícito.

## Rotas e configuração da aplicação

Defina as rotas na aplicação e registre-as com `provideRouter`:

```ts
import { provideRouter, type Routes } from '@angular/router';
import { ProjectPage } from './pages/project-page';
import { HelpPage } from './pages/help-page';

export const routes: Routes = [
  { path: 'projects/:id', component: ProjectPage },
  { path: 'help', component: HelpPage },
];

export const appConfig = {
  providers: [provideRouter(routes)],
};
```

Em uma aplicação existente, use a configuração de Router que ela já possui.
`UiButtonLink` não declara rotas nem substitui a configuração do consumidor.

## Componente

```ts
import { Component } from '@angular/core';
import {
  UiButtonLink,
  type RouterLinkTarget,
} from '@daniel-enes/shared-ui';

@Component({
  standalone: true,
  imports: [UiButtonLink],
  templateUrl: './button-links.html',
})
export class ButtonLinks {
  readonly projectDetails: RouterLinkTarget = ['/projects', 42];
  readonly helpPage: RouterLinkTarget = '/help';
}
```

## Template

```html
<ui-button-link
  text="Atividade do projeto"
  icon="bi bi-clock-history"
  variant="primary"
  [routerLink]="projectDetails"
  [queryParams]="{ tab: 'activity' }"
  fragment="history"
/>

<ui-button-link
  text="Ajuda em outra aba"
  variant="outline-secondary"
  [routerLink]="helpPage"
  target="_blank"
  rel="noopener"
/>

<ui-button-link
  text="Substituir entrada atual"
  variant="secondary"
  [routerLink]="helpPage"
  [replaceUrl]="true"
/>
```

`routerLink` é obrigatório. `target` começa vazio: a biblioteca não escolhe
`'_self'` ou `'_blank'`; neste exemplo, o segundo link define ambos `target` e
`rel` explicitamente. Para URLs externas, use uma âncora nativa com `href`,
pois `UiButtonLink` não expõe um input `href`.
