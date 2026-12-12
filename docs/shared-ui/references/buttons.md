# Botões e links

Este guia documenta `UiButton` e `UiButtonLink`, componentes standalone
exportados por `@daniel-enes/shared-ui`. Ambos usam classes Bootstrap e aceitam
texto e ícone por inputs; não projetam conteúdo arbitrário. Importe componentes
e tipos pelo ponto de entrada público:

```ts
import { UiButton, UiButtonLink } from '@daniel-enes/shared-ui';
import type {
  RouterLinkTarget,
  UiButtonSize,
  UiButtonVariant,
} from '@daniel-enes/shared-ui';
```

## Qual componente utilizar

| Componente | Finalidade | Elemento renderizado |
| --- | --- | --- |
| `UiButton` | Executar uma ação, enviar um formulário ou apresentar um controle com estado de carregamento | `<button>` |
| `UiButtonLink` | Navegar para uma rota Angular com aparência de botão | `<a>` com `RouterLink` |

Use `UiButton` para ações. Use `UiButtonLink` para navegação; ele não oferece
um input `href` e não substitui links HTML para destinos externos. A aplicação
consumidora configura o Angular Router e define os destinos.

## Variantes e tamanhos

`UiButtonVariant` é o tipo público compartilhado pelos dois componentes:

```ts
type UiButtonVariant =
  | 'primary' | 'secondary' | 'success' | 'danger'
  | 'warning' | 'info' | 'light' | 'dark'
  | 'outline-primary' | 'outline-secondary' | 'outline-success'
  | 'outline-danger' | 'outline-warning' | 'outline-info'
  | 'outline-light' | 'outline-dark';
```

O valor padrão é `'primary'`. As variantes são mapeadas para as classes
Bootstrap correspondentes, como `btn-primary` e `btn-outline-primary`. A
aplicação deve carregar Bootstrap CSS e verificar se o contraste das variantes
escolhidas atende ao seu contexto visual.

`UiButtonSize` aceita somente `'sm'` e `'lg'`. O input `size` é opcional e seu
padrão é `undefined`; nesse caso, o componente não adiciona `btn-sm` nem
`btn-lg`, usando o tamanho padrão das classes Bootstrap. Não existe uma opção
`'md'`.

## `UiButton`

Nenhum input é obrigatório. `text` e `icon` são opcionais e, quando ambos
ficam vazios, a aplicação precisa fornecer um nome acessível por `ariaLabel`.

### Inputs

| Input | Tipo | Padrão / comportamento |
| --- | --- | --- |
| `text` | `string` | `''`; texto visível do botão |
| `icon` | `string` | `''`; classes do ícone, por exemplo `bi bi-save` |
| `variant` | `UiButtonVariant` | `'primary'` |
| `size` | `UiButtonSize \| undefined` | `undefined`; sem classe de tamanho adicional |
| `type` | `'button' \| 'submit'` | `'button'`; escolha `'submit'` explicitamente dentro de um formulário |
| `disabled` | `boolean` | `false` |
| `loading` | `boolean` | `false`; também desabilita o botão |
| `loadingMessage` | `string` | `''`; texto de status apresentado durante o carregamento, se não vazio |
| `fullWidth` | `boolean` | `false`; aplica largura total ao elemento interno |
| `ariaLabel` | `string` | `''`; nome acessível opcional, importante para botões apenas com ícone |
| `ariaDescribedBy` | `string` | `''`; valor encaminhado a `aria-describedby` |
| `title` | `string` | `''`; se vazio, o atributo `title` usa `ariaLabel` |
| `uiTooltip` | `UiTooltipContent \| null` | `null` |
| `uiTooltipPosition` | `UiTooltipPosition` | `'top'` |
| `uiTooltipShowDelay` | `number` | `300` ms |
| `uiTooltipHideDelay` | `number` | `100` ms |
| `uiTooltipDisabled` | `boolean` | `false` |
| `uiPopover` | `UiPopoverContent \| null` | `null` |
| `uiPopoverPosition` | `UiPopoverPosition` | `'top'` |
| `uiPopoverDisabled` | `boolean` | `false`; o popover também fica desabilitado enquanto o botão estiver desabilitado ou carregando |

### Model e output

`clicked` é o output específico do componente. Ele emite `void` quando o botão
é ativado e não está desabilitado nem carregando. Não use `(click)` como se
fosse o output público do componente.

`uiPopoverOpen` é um model booleano com padrão `false`; pode ser controlado
diretamente ou por two-way binding, que expõe `uiPopoverOpenChange`.
`UiButton` expõe os inputs de tooltip e popover; para seus comportamentos e
tipos, consulte [Tooltips e popovers](./tooltips-popovers.md).

## `UiButtonLink`

`routerLink` é o input obrigatório. Os demais inputs são opcionais; `text` e
`icon` começam vazios, então forneça texto visível ou um `ariaLabel` adequado.

### Inputs

| Input | Tipo | Padrão / comportamento |
| --- | --- | --- |
| `routerLink` | `RouterLinkTarget` | **Obrigatório**; destino passado ao `RouterLink` |
| `text` | `string` | `''`; texto visível do link |
| `icon` | `string` | `''`; classes do ícone |
| `variant` | `UiButtonVariant` | `'primary'` |
| `size` | `UiButtonSize \| undefined` | `undefined`; sem classe de tamanho adicional |
| `queryParams` | `Params \| null` | `null`; tipo `Params` do Angular Router |
| `fragment` | `string` | `''`; fragmento opcional da URL |
| `target` | `string` | `''`; não há um alvo `_self` ou `_blank` configurado pela biblioteca |
| `rel` | `string` | `''` |
| `replaceUrl` | `boolean` | `false`; passado ao `RouterLink` |
| `fullWidth` | `boolean` | `false` |
| `ariaLabel` | `string` | `''`; nome acessível opcional |
| `ariaDescribedBy` | `string` | `''`; valor encaminhado a `aria-describedby` |
| `title` | `string` | `''`; se vazio, o atributo `title` usa `ariaLabel` |
| `uiTooltip` | `UiTooltipContent \| null` | `null` |
| `uiTooltipPosition` | `UiTooltipPosition` | `'top'` |
| `uiTooltipShowDelay` | `number` | `300` ms |
| `uiTooltipHideDelay` | `number` | `100` ms |
| `uiTooltipDisabled` | `boolean` | `false` |

O input `target` começa como string vazia e o template encaminha `undefined`
quando ele está vazio; portanto, o componente não escolhe explicitamente
`'_self'` ou `'_blank'`. Defina `target` e, quando apropriado, `rel`
explicitamente para outro comportamento de navegação. O componente não tem
inputs `disabled`, `loading` ou popover.

### Destinos e Router

`RouterLinkTarget` é o tipo público do destino:

```ts
type RouterLinkTarget =
  | string
  | readonly unknown[]
  | UrlTree
  | null
  | undefined;
```

O input continua obrigatório, embora o tipo também admita `null` e `undefined`;
para navegar, forneça um destino concreto. Strings, arrays de comandos e
`UrlTree` são tratados pelo Angular Router. A aplicação define suas rotas e
registra o Router, por exemplo, com `provideRouter(routes)`.

`queryParams`, `fragment` e `replaceUrl` são encaminhados ao `RouterLink`.
`target` e `rel` são encaminhados ao elemento âncora. O output `clicked` emite
quando o link é ativado; ele não representa a conclusão bem-sucedida da
navegação.

### Output

`clicked` é o único output explícito de `UiButtonLink` e emite `void` quando
seu elemento âncora é ativado. O componente não cancela nem substitui a
navegação do Router.

## Acessibilidade e composição

- Os componentes renderizam elementos nativos: `<button>` para ações e `<a>`
  para navegação. O link não adiciona um `tabindex` redundante.
- O texto visível fornece o nome acessível. Os ícones são marcados como
  decorativos; para um controle apenas com ícone, forneça `ariaLabel`.
- `title` usa `ariaLabel` como fallback, mas não substitui o nome acessível.
  `ariaDescribedBy` encaminha uma associação a conteúdo descritivo existente.
- `disabled` e `loading` em `UiButton` resultam em um botão nativamente
  desabilitado e impedem a emissão de `clicked`. Durante `loading`, o botão
  recebe `aria-busy="true"` e apresenta um spinner decorativo. Uma mensagem
  `loadingMessage` não vazia é apresentada como status polido; sem mensagem,
  não há anúncio de carregamento.
- `UiButtonLink` é um link, não um botão desabilitável. Não use sua aparência
  para representar uma ação que deveria ser um botão.
- Classes aplicadas ao host `<ui-button>` ou `<ui-button-link>` não são
  aplicadas ao elemento interno. Use `variant`, `size` e `fullWidth` para a
  apresentação do controle; `fullWidth` também transforma o host em bloco.
- A aplicação fornece o texto, os nomes acessíveis e a folha de estilos de
  ícones quando utilizada. Tooltip não substitui um nome acessível.

## Exemplos relacionados

- [Variantes, tamanhos e estados de ação](../examples/buttons/actions-and-states.md)
- [Links com Angular Router](../examples/buttons/router-navigation.md)
