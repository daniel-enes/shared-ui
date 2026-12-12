# Exemplo: trilha de breadcrumbs

Use `UiBreadcrumbs` para apresentar uma trilha que a aplicação montou. O
componente oferece três tipos de item; o consumidor decide quais destinos
existem e qual nível é o atual.

```ts
import { Component } from '@angular/core';
import { UiBreadcrumbs } from '@daniel-enes/shared-ui';
import type { BreadcrumbItem } from '@daniel-enes/shared-ui';

@Component({
  standalone: true,
  imports: [UiBreadcrumbs],
  templateUrl: './project-page.html',
})
export class ProjectPage {
  readonly trail: readonly BreadcrumbItem[] = [
    { kind: 'router', label: 'Início', routerLink: '/' },
    { kind: 'router', label: 'Projetos', routerLink: '/projects' },
    { kind: 'text', label: 'Projeto 42', current: true },
  ];

  readonly externalTrail: readonly BreadcrumbItem[] = [
    { kind: 'href', label: 'Documentação', href: 'https://angular.dev' },
    { kind: 'text', label: 'Externa', current: true },
  ];
}
```

```html
<ui-breadcrumbs [items]="trail" ariaLabel="Trilha do projeto atual" />

<ui-breadcrumbs
  [items]="externalTrail"
  ariaLabel="Trilha da documentação externa"
  separator="›"
/>
```

Os destinos `routerLink` precisam existir na configuração Angular Router da
aplicação. O item atual é texto com `current: true`; o componente não descobre
automaticamente a rota atual. O `ariaLabel` identifica cada navegação
independentemente.
