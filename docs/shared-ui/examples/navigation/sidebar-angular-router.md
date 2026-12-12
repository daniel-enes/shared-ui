# Exemplo: Sidebar com Angular Router

`UiSidebar` organiza a navegação; Angular Router define as rotas, links e
conteúdo. Este padrão conciso mostra o shell persistente e o conteúdo de rota.
O Component Lab possui uma demonstração integrada mais completa.

## Rotas do consumidor

```ts
import { AdminShell } from './admin-shell';
import { OverviewPage } from './pages/overview-page';
import { RequestsPage } from './pages/requests-page';
import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'admin',
    component: AdminShell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      { path: 'overview', component: OverviewPage },
      { path: 'requests', component: RequestsPage },
    ],
  },
];
```

Registre-as no bootstrap da aplicação:

```ts
import type { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

## Shell e template

```ts
import { Component, signal } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import {
  UiSidebar,
  UiSidebarGroup,
  UiSidebarHeader,
  UiSidebarLink,
  UiSidebarNavigation,
} from '@daniel-enes/shared-ui';

@Component({
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    UiSidebar,
    UiSidebarGroup,
    UiSidebarHeader,
    UiSidebarLink,
    UiSidebarNavigation,
  ],
  templateUrl: './admin-shell.html',
})
export class AdminShell {
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly groupExpanded = signal(true);
}
```

```html
<ui-sidebar
  [collapsed]="collapsed()"
  (collapsedChange)="collapsed.set($event)"
  [mobileOpen]="mobileOpen()"
  (mobileOpenChange)="mobileOpen.set($event)"
  ariaLabel="Navegação administrativa"
  collapseLabel="Recolher navegação"
  expandLabel="Expandir navegação"
  closeLabel="Fechar navegação"
>
  <div uiSidebarHeader>Administração</div>

  <nav uiSidebarNavigation aria-label="Seções administrativas">
    <a
      uiSidebarLink
      routerLink="overview"
      routerLinkActive="active"
      [routerLinkActiveOptions]="{ exact: true }"
      ariaCurrentWhenActive="page"
    >
      <span class="ui-sidebar-link-label">Visão geral</span>
    </a>

    <ui-sidebar-group
      label="Operações"
      [expanded]="groupExpanded()"
      (expandedChange)="groupExpanded.set($event)"
    >
      <a
        uiSidebarLink
        routerLink="requests"
        routerLinkActive="active"
        [routerLinkActiveOptions]="{ exact: true }"
        ariaCurrentWhenActive="page"
      >
        <span class="ui-sidebar-link-label">Solicitações</span>
      </a>
    </ui-sidebar-group>
  </nav>
</ui-sidebar>

<main aria-label="Conteúdo administrativo">
  <router-outlet />
</main>
```

Os `routerLink` são relativos porque o shell é ativado em `/admin`. O
`RouterLinkActive` e `ariaCurrentWhenActive` são diretivas/inputs do Angular
Router: eles atualizam a classe e o estado acessível do link ativo. A Sidebar
apenas apresenta a âncora e fecha o drawer mobile quando um link marcado com
`uiSidebarLink` é selecionado.

`UiSidebar` não administra permissões, redirecionamentos ou carregamento das
páginas. Essas responsabilidades permanecem com o Router e a aplicação.
Consulte a [demonstração de Sidebar + Angular Router no Component
Lab](../../../../projects/component-lab/src/app/pages/navigation/ui-sidebar-router-demo-page.html)
para uma composição executável com grupos, rotas filhas e navegação mobile.
