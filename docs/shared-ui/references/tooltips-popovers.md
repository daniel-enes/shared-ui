# Tooltips e popovers

Este guia documenta as diretivas públicas `UiTooltip` e `UiPopover`. Ambas usam
Angular CDK Overlay para apresentar conteúdo relacionado a um elemento acionador,
mas têm interações e semânticas diferentes: tooltip complementa a descrição de um
controle; popover abre um painel do tipo diálogo que pode conter controles.

Importe as diretivas e seus tipos pela entrada pública da biblioteca:

```ts
import { UiPopover, UiTooltip } from '@daniel-enes/shared-ui';
import type {
  UiPopoverContent,
  UiPopoverPosition,
  UiTooltipContent,
  UiTooltipPosition,
} from '@daniel-enes/shared-ui';
```

O consumidor também deve carregar o CSS estrutural do CDK Overlay e os estilos
Bootstrap usados pelo projeto. Consulte o [guia de instalação da Shared-UI](../../../projects/shared-ui/README.md).

## `UiTooltip`

### Finalidade e conteúdo

Use `UiTooltip` para uma dica curta e não interativa que complementa um controle
existente. O tooltip não substitui seu nome acessível nem deve conter botões,
links ou campos que precisem receber foco.

`UiTooltipContent` é `string | TemplateRef<unknown>`. Strings são renderizadas
como texto, não como HTML. Um `TemplateRef` permite estruturar informação
complementar; mantenha esse conteúdo não interativo.

### Inputs e comportamento

| Input público | Tipo | Padrão / comportamento |
| --- | --- | --- |
| `uiTooltip` | `UiTooltipContent \| null` | `null`; conteúdo. String vazia ou somente espaços não abre o tooltip. |
| `uiTooltipPosition` | `UiTooltipPosition` | `'top'`; posição preferida entre `'top'`, `'bottom'`, `'left'` e `'right'`. |
| `uiTooltipShowDelay` | `number` | `300` ms; atraso para abrir pelo ponteiro. |
| `uiTooltipHideDelay` | `number` | `100` ms; atraso para fechar depois que a interação termina. |
| `uiTooltipDisabled` | `boolean` | `false`; desabilita e fecha o tooltip. |
| `aria-describedby` | `string` | Entrada opcional para descrições existentes; os IDs são preservados e combinados com o ID do tooltip enquanto ele está aberto. |
| `title` | `string` | Entrada opcional para o título nativo; é suprimido enquanto há tooltip utilizável e habilitado, e restaurado quando o tooltip fica indisponível ou desabilitado. |

`UiTooltip` não possui model nem output público de abertura. A abertura é
determinada pela interação no acionador. O valor padrão de `aria-describedby` é
preservado; o componente acrescenta o ID gerado do tooltip enquanto ele está
aberto e o remove ao fechar.

Em elementos nativos, importe `UiTooltip` no componente standalone e use a
diretiva no elemento. `UiButton` e `UiButtonLink` também expõem inputs de tooltip;
para esses componentes, `ariaDescribedBy` fornece a descrição existente.

```html
<button
  type="button"
  aria-describedby="record-description"
  uiTooltip="O código é atribuído ao salvar."
  uiTooltipPosition="right"
>
  Código do registro
</button>
<p id="record-description">Campo obrigatório do cadastro.</p>
```

### Gatilhos e fechamento

- Ponteiro não touch: entrar sobre o acionador solicita abertura após
  `uiTooltipShowDelay`. Sair do acionador solicita fechamento após
  `uiTooltipHideDelay`.
- O tooltip permanece aberto enquanto o ponteiro estiver sobre o acionador ou
  sobre o próprio painel, permitindo mover o ponteiro até a dica.
- Foco de teclado ou programático abre imediatamente, sem o atraso de hover.
  Quando esse foco termina e não há ponteiro sobre o acionador ou painel, o
  fechamento usa o atraso configurado.
- Escape fecha imediatamente um tooltip aberto. Se a abertura pelo ponteiro
  ainda estiver aguardando o atraso, Escape cancela a abertura pendente sem
  consumir o evento.
- Depois de fechar com Escape, o tooltip não reabre durante a mesma interação
  ativa; a pessoa precisa encerrar e iniciar uma nova interação.
- Conteúdo vazio, `null` ou `uiTooltipDisabled=true` impede a abertura e fecha
  um tooltip já visível.

Eventos de ponteiro touch não abrem o tooltip e a diretiva não impede a ativação
normal do controle. Não há gatilho de toque alternativo implementado.

### Posicionamento e CDK Overlay

`uiTooltipPosition` define a posição preferida. O CDK tenta primeiro essa posição
e, se necessário, usa estas alternativas:

| Preferida | Alternativas |
| --- | --- |
| `top` | `bottom`, `right`, `left` |
| `bottom` | `top`, `right`, `left` |
| `left` | `right`, `top`, `bottom` |
| `right` | `left`, `top`, `bottom` |

A estratégia considera `Directionality` para os lados, mantém margem de viewport
de 8 px e pode empurrar o painel para dentro da área visível. O CDK reposiciona o
overlay ao rolar. A posição efetiva pode diferir da preferida perto das bordas;
não há output com a posição final.

O painel é criado no CDK Overlay, sem backdrop. A superfície tem largura máxima
responsiva de até 20 rem, uma animação de entrada de 120 ms e desativa essa
animação com `prefers-reduced-motion`. As variáveis CSS disponíveis para
personalização são `--ui-tooltip-border`, `--ui-tooltip-background` e
`--ui-tooltip-color`.

### Acessibilidade e limites

O painel usa `role="tooltip"` e um ID único. Enquanto está aberto, esse ID é
adicionado a `aria-describedby` do acionador, sem substituir IDs já existentes.
O tooltip não recebe foco: a dica deve apenas complementar a descrição do
controle. O foco de teclado no acionador abre o painel e Escape o fecha.

Como o gatilho de toque não é implementado e o conteúdo não é interativo, toda
informação essencial deve continuar disponível no texto da página ou em outro
controle acessível. Não use o tooltip como único nome de um botão ou como
substituto de instruções necessárias.

## `UiPopover`

### Finalidade e conteúdo

Use `UiPopover` para apresentar um painel relacionado a um acionador, com
conteúdo que pode ser mais elaborado e incluir controles interativos. A entrada
`uiPopover` aceita `UiPopoverContent`, definido como
`string | TemplateRef<unknown>`. Strings são apresentadas literalmente; use
`TemplateRef` para conteúdo Angular estruturado, links ou ações.

O painel usa `role="dialog"` e não é modal: não apresenta backdrop nem marca
`aria-modal`. O consumidor escolhe um acionador com semântica de interação
adequada, normalmente um botão.

### Inputs, model e saída

| API pública | Tipo | Padrão / comportamento |
| --- | --- | --- |
| `uiPopover` | input `UiPopoverContent \| null` | `null`; conteúdo do painel. |
| `uiPopoverPosition` | input `UiPopoverPosition` | `'top'`; posição preferida entre `'top'`, `'bottom'`, `'left'` e `'right'`. |
| `uiPopoverOpen` / `uiPopoverOpenChange` | model / output `boolean` | Estado controlável; começa `false`. |
| `uiPopoverDisabled` | input `boolean` | `false`; bloqueia a abertura e fecha um painel aberto. |

Sem model controlado, clique no acionador alterna o painel. O model permite
também abrir ou fechar a partir da aplicação:

```html
<button
  type="button"
  [uiPopover]="'Informações adicionais.'"
  [(uiPopoverOpen)]="popoverOpen"
>
  Detalhes
</button>
```

`uiPopoverOpen` e `uiPopoverOpenChange` mantêm o estado sincronizado. Se o
conteúdo ficar indisponível ou o popover for desabilitado enquanto está aberto,
o painel fecha e o model volta a `false`.

`UiButton` expõe os inputs de popover, inclusive `uiPopoverOpen`; `UiButtonLink`
não expõe popover. Para um controle `UiButton` desabilitado, o popover também
fica desabilitado.

### Gatilhos e fechamento

- Clique no acionador abre ou fecha o popover. Em botões nativos, Enter, Espaço
  e ativação touch geram o clique nativo e usam esse mesmo comportamento.
- Clique fora do acionador e do painel fecha o popover sem backdrop. O foco não
  é deslocado da ação externa que recebeu o clique.
- Escape fecha o painel e devolve o foco ao acionador conectado.
- Fechamento programático restaura o foco ao acionador somente se o foco ainda
  estiver dentro do painel; se o foco já estiver em outro local, não é movido.
- Se o acionador for destruído, o overlay é removido. Se estiver dentro de um
  modal Bootstrap e esse modal fechar, o popover também fecha.

A diretiva escuta clique, não implementa sua própria sequência de teclado para
elementos genéricos. Se não usar um botão nativo ou `UiButton`, a aplicação deve
fornecer semântica e interação de teclado equivalentes.

### Posicionamento, foco e CDK Overlay

`uiPopoverPosition` define a posição preferida. A ordem de alternativas é a mesma
do tooltip: `top` tenta `bottom`, `right`, `left`; `bottom` tenta `top`, `right`,
`left`; `left` tenta `right`, `top`, `bottom`; `right` tenta `left`, `top`,
`bottom`. A estratégia usa margem de viewport de 8 px, pode empurrar o painel
para dentro da viewport e é atualizada durante rolagem. Lados consideram
`Directionality`; não há input para escolher fallback customizado nem output
para informar a posição final.

O CDK cria e posiciona o painel sem backdrop. Ao abrir, o componente foca o
primeiro controle focável e tabbable do conteúdo; se não houver um, foca a
superfície do diálogo. `Tab` não fica preso ao painel. A superfície aceita
rolagem quando o conteúdo excede a altura disponível.

Quando o acionador está dentro de um modal Bootstrap aberto, o host do overlay é
mantido dentro desse modal para preservar seu contexto de foco; esconder o modal
fecha o popover. O painel também acompanha o atributo `data-bs-theme` do
acionador e seus ancestrais.

### Acessibilidade e limites

O acionador recebe `aria-haspopup="dialog"` e `aria-expanded`; enquanto aberto,
também recebe `aria-controls` apontando para o painel. O painel tem `role="dialog"`,
`tabindex="-1"` e `aria-labelledby` apontando para o ID do acionador. Se o
acionador não tiver ID, a diretiva gera um ID temporário. Dê ao acionador um nome
acessível claro, pois esse nome também identifica o diálogo.

O popover não prende Tab, não tem backdrop e não usa `aria-modal`. Conteúdo
interativo pode permitir que o foco saia do painel; isso é diferente de um modal.
Use o popover para um conjunto curto de informações ou ações relacionadas ao
acionador, não como substituto de um diálogo modal ou de uma navegação complexa.

Não há inputs de atraso ou animação no popover. Sua superfície tem largura máxima
responsiva de até 24 rem, altura máxima limitada à viewport e rolagem interna. As
variáveis CSS disponíveis são `--ui-popover-border`, `--ui-popover-background` e
`--ui-popover-color`, com fallbacks para tokens Bootstrap.

## Comparação

| Aspecto | `UiTooltip` | `UiPopover` |
| --- | --- | --- |
| Uso | Dica breve e complementar | Painel relacionado ao acionador, inclusive com ações |
| Conteúdo | Texto ou template não interativo | Texto ou template que pode conter controles |
| Gatilhos | Ponteiro não touch e foco; foco abre imediatamente | Clique/toggle ou alteração do model |
| Fechamento | Ponteiro/foco deixam a interação, Escape, desabilitar ou remover conteúdo | Segundo clique, clique fora, Escape, controle externo ou indisponibilidade |
| Semântica | `role="tooltip"` relacionado por `aria-describedby` | `role="dialog"` relacionado por `aria-labelledby`; `aria-haspopup="dialog"` no acionador |
| Foco | Não recebe foco | Foca o primeiro controle tabbable ou a superfície; Escape restaura ao acionador |
| Toque | Eventos de ponteiro touch não abrem a dica | A ativação por clique nativo também funciona em toque |
| Configuração | Posição preferida, atrasos e desabilitação | Posição preferida, model de abertura e desabilitação |

Escolha `UiTooltip` apenas para informação curta que não exige interação nem
substitui o nome acessível. Escolha `UiPopover` quando a pessoa precisa abrir um
painel ligado a um controle para consultar informação ou interagir com ações.
Nenhum deles é um modal, sistema de notificações ou mecanismo de conteúdo global.

## Responsabilidades da aplicação

A aplicação consumidora fornece o texto ou template, nome acessível e semântica
do acionador, estado do popover quando controlado, estilos estruturais do CDK e
Bootstrap, além de uma alternativa acessível para informações essenciais. Use
`TemplateRef` para conteúdo Angular; strings são sempre texto literal. Não
importe painéis ou serviços internos da biblioteca.

## Exemplos relacionados

- [Tooltip informativo com posição e atrasos](../examples/tooltips-popovers/tooltip-informational.md)
- [Popover interativo com abertura controlada](../examples/tooltips-popovers/popover-interactive.md)

## Referências da implementação

- [Exportações públicas](../../../projects/shared-ui/src/public-api.ts)
- [Diretiva `UiTooltip`](../../../projects/shared-ui/src/lib/components/tooltip/tooltip.directive.ts)
- [Tipos de `UiTooltip`](../../../projects/shared-ui/src/lib/components/tooltip/tooltip.model.ts)
- [Testes de `UiTooltip`](../../../projects/shared-ui/src/lib/components/tooltip/tooltip.directive.spec.ts)
- [Diretiva `UiPopover`](../../../projects/shared-ui/src/lib/components/popover/popover.directive.ts)
- [Tipos de `UiPopover`](../../../projects/shared-ui/src/lib/components/popover/popover.model.ts)
- [Testes de `UiPopover`](../../../projects/shared-ui/src/lib/components/popover/popover.directive.spec.ts)
- [Integração de overlay do CDK](../../../projects/shared-ui/README.md)
- [Demonstração de `UiTooltip`](../../../projects/component-lab/src/app/pages/overlays/ui-tooltip-page.html)
- [Demonstração de `UiPopover`](../../../projects/component-lab/src/app/pages/overlays/ui-popover-page.html)
