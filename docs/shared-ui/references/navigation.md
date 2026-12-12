# Navegação da Shared UI

Este guia descreve as APIs públicas implementadas para breadcrumbs e navegação
lateral em `@daniel-enes/shared-ui`. Os componentes fornecem estrutura visual e
interação acessível; a aplicação consumidora continua responsável por rotas,
destinos, dados de navegação, conteúdo das páginas e textos localizados.

Importe componentes, diretivas e tipos pela entrada pública da biblioteca:

```ts
import {
  UiBreadcrumbs,
  UiSidebar,
  UiSidebarGroup,
  UiSidebarLink,
  UiSidebarHeader,
  UiSidebarNavigation,
  UiSidebarFooter,
  UiSidebarGroupIcon,
} from '@daniel-enes/shared-ui';
import type {
  BreadcrumbItem,
  RouterLinkTarget,
} from '@daniel-enes/shared-ui';
```

## Responsabilidades e escolha do componente

| Componente | Use quando | Não é responsável por |
| --- | --- | --- |
| `UiBreadcrumbs` | Apresentar a hierarquia de localização da página atual, com links ou níveis de texto | Descobrir automaticamente a rota, gerar labels ou marcar automaticamente a rota atual |
| `UiSidebar` | Compor navegação lateral persistente, com estados desktop recolhido/expandido e drawer mobile | Definir rotas, selecionar página ativa ou criar o botão externo que abre o drawer |
| `UiSidebarGroup` | Agrupar links relacionados em um disclosure, com flyout quando a Sidebar está recolhida no desktop | Definir os destinos dos links ou gerenciar estado de negócio |

`UiBreadcrumbs` tem integração direta com `RouterLink` para itens do tipo
`router`. `UiSidebar` e `UiSidebarGroup` não importam nem configuram Angular
Router: usam conteúdo projetado, normalmente âncoras nativas. O consumidor pode
aplicar `RouterLink` e `RouterLinkActive` nessas âncoras.

`UiBreadcrumbs` usa `RouterLink` do Angular Router; o pacote da biblioteca já
declara Angular Router como peer dependency. A Sidebar não depende do Router
para apresentar links comuns; uma aplicação que usa rotas importa e configura
as diretivas/provedores do Router no próprio shell.

## `UiBreadcrumbs`

O componente renderiza um `<nav>` nomeado, uma lista ordenada e itens na ordem
recebida. Ele não lê a configuração do Router e não reduz automaticamente
trilhas longas. O estilo permite quebra de linha para rótulos extensos.

### API

| Input | Tipo | Padrão / comportamento |
| --- | --- | --- |
| `items` | `readonly BreadcrumbItem[]` | Obrigatória; fornece a trilha |
| `ariaLabel` | `string` | Obrigatória; nome acessível do `<nav>` |
| `separator` | `string` | `'/'`; texto mostrado entre itens e oculto de tecnologias assistivas |

Não há models ou outputs.

`BreadcrumbItem` é uma união discriminada pelo campo `kind`:

```ts
type BreadcrumbItem =
  | { kind: 'router'; label: string; routerLink: NonNullable<RouterLinkTarget> }
  | { kind: 'href'; label: string; href: string }
  | { kind: 'text'; label: string; current?: boolean };
```

Os tipos reais também restringem combinações incompatíveis: um item `router`
não aceita `href` nem `current`; um item `href` não aceita `routerLink` nem
`current`. `RouterLinkTarget` é o tipo público de destino do Angular Router reutilizado
pela biblioteca (`string | readonly unknown[] | UrlTree | null | undefined`);
no breadcrumb ele não pode ser `null` ou `undefined`.

- `kind: 'router'` cria um link com o `RouterLink` do Angular.
- `kind: 'href'` cria um link HTML convencional.
- `kind: 'text'` apresenta texto sem destino. Quando `current: true`, recebe
  `aria-current="page"` e estilo visual de item atual.

O componente **não** marca o último item automaticamente e `current` só se
aplica a itens `text`. Se o item atual não deve ser link, represente-o como
`{ kind: 'text', current: true }`.

```ts
import type { BreadcrumbItem } from '@daniel-enes/shared-ui';

readonly trail: readonly BreadcrumbItem[] = [
  { kind: 'router', label: 'Início', routerLink: '/' },
  { kind: 'router', label: 'Projetos', routerLink: '/projects' },
  { kind: 'text', label: 'Projeto 42', current: true },
];
```

```html
<ui-breadcrumbs
  [items]="trail"
  ariaLabel="Trilha de navegação"
  separator="›"
/>
```

Use destinos existentes no Router consumidor para os itens `router`. O item
`href` continua sendo adequado para URLs externas ou navegação HTML comum.

## `UiSidebar`

`UiSidebar` apresenta as áreas de cabeçalho, navegação e rodapé por projeção.
As diretivas que identificam esses slots são `UiSidebarHeader`,
`UiSidebarNavigation` e `UiSidebarFooter`. A aplicação fornece o elemento
`<nav>` e seu próprio nome acessível.

### Inputs, models e outputs

| API | Tipo | Padrão / comportamento |
| --- | --- | --- |
| `id` | input `string \| undefined` | Opcional; quando omitido, a biblioteca gera um ID |
| `ariaLabel` | input `string` | Obrigatória; nome acessível do elemento lateral |
| `expandedWidth` | input `string` | `'16rem'`; largura expandida no desktop |
| `collapsedWidth` | input `string` | `'4.5rem'`; largura recolhida no desktop |
| `collapseLabel` | input `string` | Obrigatória; nome do controle desktop para recolher |
| `expandLabel` | input `string` | Obrigatória; nome do controle desktop para expandir |
| `closeLabel` | input `string` | Obrigatória; nome do controle de fechamento mobile |
| `mobileBreakpoint` | input `number` | `992`; viewport com largura menor entra no modo mobile |
| `showCollapseToggle` | input `boolean` | `true`; controla a exibição do botão desktop |
| `collapsed` / `collapsedChange` | model / output `boolean` | Estado desktop; começa `false` |
| `mobileOpen` / `mobileOpenChange` | model / output `boolean` | Estado do drawer mobile; começa `false` |

Os dois models podem ser controlados com signal pelo consumidor ou usados como
binding de duas vias. Um acionador para abrir o drawer **não** é criado pelo
componente; a aplicação deve fornecer um botão e atualizar `mobileOpen`.
`showCollapseToggle` controla apenas o botão interno desktop. Mesmo quando um
controle estiver oculto, os labels obrigatórios continuam sendo inputs
obrigatórios.

### Slots e links projetados

| Diretiva pública | Uso |
| --- | --- |
| `UiSidebarHeader` | Marca o conteúdo do cabeçalho |
| `UiSidebarNavigation` | Marca a região de navegação |
| `UiSidebarFooter` | Marca o rodapé |
| `UiSidebarLink` | Adiciona a classe de apresentação a uma âncora nativa |

`UiSidebarLink` **não** cria um `<a>`, não navega e não depende do Router. Use-o
em uma âncora HTML e forneça `href` ou uma diretiva de navegação do consumidor.
Envolva o nome visível do link em `.ui-sidebar-link-label`: a classe permite
ocultar visualmente o texto no estado recolhido sem remover o nome acessível.

```html
<ui-sidebar
  [collapsed]="collapsed()"
  (collapsedChange)="collapsed.set($event)"
  [mobileOpen]="mobileOpen()"
  (mobileOpenChange)="mobileOpen.set($event)"
  ariaLabel="Navegação principal"
  collapseLabel="Recolher navegação"
  expandLabel="Expandir navegação"
  closeLabel="Fechar navegação"
>
  <div uiSidebarHeader>Área administrativa</div>

  <nav uiSidebarNavigation aria-label="Seções administrativas">
    <a uiSidebarLink href="#overview">
      <span class="ui-sidebar-link-label">Visão geral</span>
    </a>
  </nav>

  <div uiSidebarFooter>Conta atual</div>
</ui-sidebar>
```

O consumidor deve fornecer um nome em `ariaLabel` para a Sidebar e outro em
`aria-label` para o elemento `<nav>` projetado. Os rótulos de expandir,
recolher e fechar são localizados pela aplicação.

Não há componente de ícone integrado. A aplicação pode projetar seus ícones;
Bootstrap Icons é uma escolha do consumidor e precisa estar carregada pela
aplicação se forem usadas classes `bi`.

## `UiSidebarGroup`

O grupo apresenta um botão disclosure e projeta seu conteúdo dentro do submenu.
Use-o dentro do conteúdo da Sidebar; links projetados continuam sendo
responsabilidade do consumidor.

| API | Tipo | Padrão / comportamento |
| --- | --- | --- |
| `label` | input `string` | Obrigatória; nome do botão disclosure |
| `expanded` / `expandedChange` | model / output `boolean` | Estado expandido inline; começa `false` |
| `disabled` | input `boolean` | `false`; desabilita o botão do grupo |
| `UiSidebarGroupIcon` | diretiva de projeção | Marca conteúdo opcional de ícone para o grupo |

O botão usa `aria-expanded` e `aria-controls`, com IDs gerados pela biblioteca.
O conteúdo projetado pode conter âncoras com `UiSidebarLink`, RouterLink e
`RouterLinkActive`. A diretiva `UiSidebarGroupIcon` é opcional:

```html
<ui-sidebar-group
  label="Operações"
  [expanded]="operationsExpanded()"
  (expandedChange)="operationsExpanded.set($event)"
>
  <ng-container uiSidebarGroupIcon>
    <i class="bi bi-inboxes" aria-hidden="true"></i>
  </ng-container>

  <a uiSidebarLink href="#requests">
    <span class="ui-sidebar-link-label">Solicitações</span>
  </a>
</ui-sidebar-group>
```

A classe `bi` depende de Bootstrap Icons carregado pela aplicação. Ícones
decorativos devem ser ocultos de tecnologias assistivas; o nome do grupo vem da
input `label`.

`disabled` desabilita o botão do grupo. Ele não desabilita automaticamente os
links projetados dentro do submenu; o consumidor mantém essa responsabilidade.

### Comportamento combinado e responsividade

- No desktop, a Sidebar inicia expandida. `collapsed` controla a largura e a
  apresentação do texto.
- Com a Sidebar expandida, grupos abrem o submenu inline e `expanded` reflete
  essa expansão.
- Com a Sidebar recolhida no desktop, os grupos abrem flyouts posicionados ao
  lado da Sidebar. Nesse modo, a abertura do flyout não altera o model
  `expanded`; apenas um flyout fica aberto por vez.
- Flyouts fecham com `Escape` ou clique fora; `Escape` devolve o foco ao
  acionador. Ao selecionar um link no flyout, ele fecha.
- Abaixo de `mobileBreakpoint`, a Sidebar é um drawer mobile, não uma coluna
  desktop estreita. Grupos permanecem inline nesse modo.
- Quando `mobileOpen` é verdadeiro, o drawer usa semântica de diálogo modal:
  move o foco para o botão de fechar, restringe Tab ao drawer, fecha com
  `Escape`, clique no backdrop, controle de fechar ou seleção de um link
  marcado com `UiSidebarLink`; o foco pode retornar ao acionador externo.
- Enquanto o drawer está aberto, o fundo fica inerte e a rolagem da página é
  bloqueada. O layout e as animações respeitam `prefers-reduced-motion`.

O estado mobile começa fechado; a aplicação normalmente projeta um acionador
externo visível em telas estreitas:

```ts
readonly collapsed = signal(false);
readonly mobileOpen = signal(false);
```

```html
<button type="button" class="d-lg-none" (click)="mobileOpen.set(true)">
  Abrir navegação
</button>

<ui-sidebar
  [collapsed]="collapsed()"
  (collapsedChange)="collapsed.set($event)"
  [mobileOpen]="mobileOpen()"
  (mobileOpenChange)="mobileOpen.set($event)"
  ariaLabel="Navegação da aplicação"
  collapseLabel="Recolher navegação"
  expandLabel="Expandir navegação"
  closeLabel="Fechar navegação"
>
  <!-- slots de cabeçalho, nav, grupos e rodapé -->
</ui-sidebar>
```

O exemplo usa a classe Bootstrap `d-lg-none`, alinhada ao breakpoint padrão de
992 px. Se a aplicação mudar `mobileBreakpoint`, deve ajustar também a
visibilidade do acionador.

## Integração com Angular Router

O Router é uma responsabilidade da aplicação. Configure as rotas e o
`RouterOutlet` no consumidor e aplique `RouterLink` às âncoras projetadas.
`RouterLinkActive` pertence ao Angular Router e controla a classe ativa e o
`aria-current`; `UiSidebarLink` só acrescenta a apresentação da Sidebar.

```ts
import { Routes } from '@angular/router';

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

```ts
import { Component, signal } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import {
  UiSidebar,
  UiSidebarHeader,
  UiSidebarGroup,
  UiSidebarLink,
  UiSidebarNavigation,
} from '@daniel-enes/shared-ui';

@Component({
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    UiSidebar,
    UiSidebarHeader,
    UiSidebarGroup,
    UiSidebarLink,
    UiSidebarNavigation,
  ],
  templateUrl: './admin-shell.html',
})
export class AdminShell {
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly operationsExpanded = signal(true);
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
  <div uiSidebarHeader>Portal administrativo</div>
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
      [expanded]="operationsExpanded()"
      (expandedChange)="operationsExpanded.set($event)"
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

<main>
  <router-outlet />
</main>
```

Para esses `routerLink` relativos, o shell precisa estar ativo na rota pai
`/admin`. O consumidor também deve registrar `provideRouter(routes)` nos
providers da aplicação. A Sidebar não mantém um estado de rota ativa: essa
indicação vem do `RouterLinkActive` aplicado pelo consumidor.

`UiBreadcrumbs` pode usar `RouterLink` para seus itens `router`, mas também não
deriva os breadcrumbs da árvore de rotas; o consumidor monta e localiza
`BreadcrumbItem[]`.

## Acessibilidade e apresentação

- Forneça `ariaLabel` para o elemento da Sidebar e um nome acessível para cada
  `<nav>` projetado. Use labels descritivos nos controles de recolher,
  expandir e fechar.
- Mantenha nomes visíveis e acessíveis nos links recolhidos; use
  `.ui-sidebar-link-label` para que a biblioteca preserve o texto acessível.
- Use `<button>` para grupos e links `<a>` para destinos. A estrutura de grupo
  é disclosure com `aria-expanded`/`aria-controls`; não é um treeview e não
  implementa navegação por setas entre itens.
- Marque a rota atual no consumidor com `RouterLinkActive` e
  `ariaCurrentWhenActive="page"`. O estilo ativo da Sidebar reconhece a classe
  `active` e `aria-current="page"`.
- Em breadcrumbs, forneça um `ariaLabel`, represente o item atual com texto e
  `current: true` e deixe os separadores decorativos, como faz o componente.
- Preserve foco visível, ordem de Tab e a preferência por movimento reduzido ao
  personalizar CSS. A quebra de linha dos breadcrumbs mantém rótulos longos
  legíveis, sem ocultar níveis da trilha.

Os componentes aceitam dimensões por inputs e usam propriedades CSS com
fallbacks para aparência. A paleta e identidade visual pertencem à aplicação
consumidora; carregar Bootstrap Icons também é responsabilidade do consumidor.

## Exemplos relacionados

Os exemplos consumidores desta área estão em [`../examples/navigation/`](../examples/navigation/):

- [Breadcrumbs](../examples/navigation/breadcrumbs.md)
- [Composição da Sidebar](../examples/navigation/sidebar-composition.md)
- [Sidebar com Angular Router](../examples/navigation/sidebar-angular-router.md)

## Component Lab

O Component Lab mantém demonstrações separadas de `UiBreadcrumbs` e
`UiSidebar`, além da integração `UiSidebar + Angular Router`. Esta última
mantém a Sidebar enquanto navega por rotas-filhas, mostra o estado ativo com
`RouterLinkActive`, e cobre os estados recolhido e mobile. Consulte
[`ui-sidebar-router-demo-page.html`](../../../projects/component-lab/src/app/pages/navigation/ui-sidebar-router-demo-page.html)
e as rotas em
[`app.routes.ts`](../../../projects/component-lab/src/app/app.routes.ts).
O exemplo abaixo apresenta o padrão de integração sem replicar todas as
páginas e controles da demonstração.

## Fontes da API

- [`public-api.ts`](../../../projects/shared-ui/src/public-api.ts) — exports de
  `UiBreadcrumbs`, `BreadcrumbItem`, `RouterLinkTarget`, `UiSidebar`,
  `UiSidebarGroup`, `UiSidebarLink` e diretivas de projeção.
- [`breadcrumbs.ts`](../../../projects/shared-ui/src/lib/components/breadcrumbs/breadcrumbs.ts)
  e [`breadcrumb-item.model.ts`](../../../projects/shared-ui/src/lib/components/breadcrumbs/breadcrumb-item.model.ts)
  — inputs e formato dos itens.
- [`sidebar.ts`](../../../projects/shared-ui/src/lib/components/sidebar/sidebar.ts),
  [`sidebar.html`](../../../projects/shared-ui/src/lib/components/sidebar/sidebar.html)
  e [`sidebar-group.ts`](../../../projects/shared-ui/src/lib/components/sidebar/sidebar-group.ts)
  — estado, projeção e interação dos componentes.
- [`sidebar-link.directive.ts`](../../../projects/shared-ui/src/lib/components/sidebar/sidebar-link.directive.ts)
  e [`sidebar-projection.directive.ts`](../../../projects/shared-ui/src/lib/components/sidebar/sidebar-projection.directive.ts)
  — diretivas de consumidor.
