# Exemplo: composição da Sidebar

Este exemplo usa links HTML convencionais. `UiSidebarLink` apenas marca a
âncora para a apresentação e para o comportamento de fechamento mobile; não
configura Angular Router.

```ts
import { Component, signal } from '@angular/core';
import {
  UiSidebar,
  UiSidebarFooter,
  UiSidebarGroup,
  UiSidebarGroupIcon,
  UiSidebarHeader,
  UiSidebarLink,
  UiSidebarNavigation,
} from '@daniel-enes/shared-ui';

@Component({
  standalone: true,
  imports: [
    UiSidebar,
    UiSidebarFooter,
    UiSidebarGroup,
    UiSidebarGroupIcon,
    UiSidebarHeader,
    UiSidebarLink,
    UiSidebarNavigation,
  ],
  templateUrl: './workspace-shell.html',
})
export class WorkspaceShell {
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly projectsExpanded = signal(true);
}
```

```html
<button
  type="button"
  class="d-lg-none"
  (click)="mobileOpen.set(true)"
>
  Abrir navegação
</button>

<ui-sidebar
  [collapsed]="collapsed()"
  (collapsedChange)="collapsed.set($event)"
  [mobileOpen]="mobileOpen()"
  (mobileOpenChange)="mobileOpen.set($event)"
  expandedWidth="18rem"
  collapsedWidth="4.5rem"
  ariaLabel="Navegação do workspace"
  collapseLabel="Recolher navegação"
  expandLabel="Expandir navegação"
  closeLabel="Fechar navegação"
>
  <div uiSidebarHeader>Workspace</div>

  <nav uiSidebarNavigation aria-label="Áreas do workspace">
    <a uiSidebarLink href="#overview">
      <i class="bi bi-speedometer2" aria-hidden="true"></i>
      <span class="ui-sidebar-link-label">Visão geral</span>
    </a>

    <ui-sidebar-group
      label="Projetos"
      [expanded]="projectsExpanded()"
      (expandedChange)="projectsExpanded.set($event)"
    >
      <ng-container uiSidebarGroupIcon>
        <i class="bi bi-folder" aria-hidden="true"></i>
      </ng-container>

      <a uiSidebarLink href="#active-projects">
        <i class="bi bi-play-circle" aria-hidden="true"></i>
        <span class="ui-sidebar-link-label">Em andamento</span>
      </a>
      <a uiSidebarLink href="#archived-projects">
        <i class="bi bi-archive" aria-hidden="true"></i>
        <span class="ui-sidebar-link-label">Arquivados</span>
      </a>
    </ui-sidebar-group>
  </nav>

  <div uiSidebarFooter>Conta de demonstração</div>
</ui-sidebar>
```

O acionador mobile é conteúdo da aplicação, não é gerado pela Sidebar. A classe
Bootstrap `d-lg-none` alinha sua visibilidade ao breakpoint padrão de 992 px;
ajuste a classe se configurar outro `mobileBreakpoint`. Os nomes dos ícones
dependem de Bootstrap Icons já carregado pelo consumidor. Sem essa biblioteca,
remova os elementos `<i>` ou use ícones da própria aplicação.
