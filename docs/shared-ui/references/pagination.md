# Paginação

Este guia documenta `UiPaginator` e `UiPaginationSummary`, suas APIs públicas e a
integração esperada com os dados mantidos pela aplicação consumidora. A paginação
não executa consultas, não acessa HTTP e não mantém uma cópia interna do estado da
página.

## Visão geral

`UiPaginator` reúne navegação entre páginas, resumo do intervalo, seletor de tamanho
de página e, opcionalmente, um campo para ir diretamente a uma página. A aplicação
fornece os valores atuais e reage aos eventos emitidos.

`UiPaginationSummary` pode ser usado isoladamente quando a aplicação precisa apenas
apresentar o intervalo atual e o total. Ele também faz parte da composição padrão
de `UiPaginator`.

Em ambos os casos, a aplicação consumidora continua responsável por:

- manter `pageIndex`, `pageSize` e os dados;
- decidir se a paginação será local ou remota;
- calcular ou solicitar os dados da página;
- informar o total correspondente ao conjunto filtrado;
- reiniciar ou ajustar o índice quando filtros ou quantidade de registros mudarem;
- apresentar os estados de carregamento, vazio e erro da consulta.

Importe componentes e tipos pelo ponto de entrada público:

```ts
import { UiPaginator, UiPaginationSummary } from '@daniel-enes/shared-ui';
import type {
  UiPaginationRange,
  UiPaginationSummaryFormatter,
  UiPaginatorLabels,
} from '@daniel-enes/shared-ui';
```

## `UiPaginator`

### Responsabilidade e estado controlado

O componente recebe `pageIndex`, `pageSize` e `totalItems` como inputs. Ele não
atualiza esses valores internamente: a aplicação deve tratar `pageIndexChange` e
`pageSizeChange` e fornecer os valores atualizados de volta.

`pageIndex` é baseado em zero; a primeira página tem índice `0`. A numeração
apresentada às pessoas começa em `1`. `totalItems` deve ser o total de registros
disponíveis para a consulta atual, não apenas a quantidade de itens da página já
carregada. Em uma integração remota, por exemplo, a API deve fornecer o total
filtrado junto com os itens da página.

### Inputs

| Input | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `pageIndex` | `number` | `0` | Índice controlado da página, começando em zero. |
| `pageSize` | `number` | `10` | Quantidade de itens por página. |
| `totalItems` | `number` | `0` | Total de itens da consulta atual. |
| `pageSizeOptions` | `readonly number[]` | `[10, 25, 50]` | Tamanhos disponíveis no seletor. |
| `labels` | `UiPaginatorLabels` | Obrigatório | Rótulos, nomes acessíveis e formatação localizada. |
| `maxVisiblePages` | `number` | `7` | Máximo de botões numéricos visíveis; o componente limita o valor a 15. Reticências não entram nessa contagem. |
| `controlPresentation` | `UiPaginationControlPresentation` | `'text'` | Apresentação dos controles: `'text'`, `'icon'` ou `'custom'`. |
| `controlTemplates` | `UiPaginationControlTemplates` | `{}` | Templates opcionais por ação, usados com apresentação `'custom'`. |
| `showSummary` | `boolean` | `true` | Mostra ou oculta o resumo. |
| `showPageSizeSelector` | `boolean` | `true` | Mostra ou oculta o seletor de tamanho. |
| `showPageJump` | `boolean` | `false` | Mostra ou oculta o campo para ir a uma página. |
| `disabled` | `boolean` | `false` | Desabilita as interações. |
| `loading` | `boolean` | `false` | Marca o controle como ocupado e desabilita as interações enquanto a aplicação carrega dados. |
| `compact` | `boolean` | `false` | Aplica a apresentação compacta do componente. |

O input `labels` é obrigatório mesmo se algumas partes visuais forem ocultadas. Sua
estrutura é:

```ts
interface UiPaginatorLabels {
  ariaLabel: string;
  pagination: UiPaginationLabels;
  pageSize: UiPageSizeSelectorLabels;
  pageJump: UiPageJumpLabels;
  summary: UiPaginationSummaryLabels;
}
```

`pagination` contém `pageLabel(pageNumber)` e os rótulos `firstPage`,
`previousPage`, `nextPage` e `lastPage`. Cada rótulo de ação fornece `ariaLabel` e
`text`, e pode fornecer também `tooltip`.

`pageSize` contém um `label` e, opcionalmente, `optionLabel(pageSize)` para
personalizar o texto das opções. `pageJump` contém `label` e `confirm`. `summary`
contém `format(range)` e `emptyText`. Esses textos são fornecidos pela aplicação:
o componente não escolhe idioma nem regras de pluralização.

Com `controlPresentation: 'custom'`, `controlTemplates` pode fornecer
`TemplateRef`s associados às ações `firstPage`, `previousPage`, `nextPage` e
`lastPage`. Se um template não for fornecido para uma ação, o controle usa sua
apresentação textual.

### Outputs

| Output | Tipo | Quando é emitido |
| --- | --- | --- |
| `pageIndexChange` | `number` | Quando a pessoa solicita outra página. O índice emitido começa em zero. |
| `pageSizeChange` | `number` | Quando a pessoa escolhe outro tamanho de página. |

Não há `model` nem two-way binding próprio. Trate os outputs e atualize os inputs:

```ts
readonly pageIndex = signal(0);
readonly pageSize = signal(10);

onPageIndexChange(pageIndex: number): void {
  this.pageIndex.set(pageIndex);
}

onPageSizeChange(pageSize: number): void {
  this.pageSize.set(pageSize);
}
```

Ao alterar o tamanho, o seletor emite primeiro `pageSizeChange` e depois
`pageIndexChange(0)`. O consumidor deve responder aos dois eventos: atualize o
tamanho no primeiro e o índice no segundo. Isso retorna ao início sem exigir que a
aplicação duplique o reset. Em uma busca remota, inicie a nova consulta quando o
novo índice for recebido, usando o tamanho que já foi atualizado.

### Composição e estados

`UiPaginator` compõe os controles públicos de paginação, resumo, seletor e salto
direto. O resumo e o seletor de tamanho são visíveis por padrão; o salto direto é
opcional. O seletor fica oculto se não houver mais de uma opção de tamanho utilizável.

Com `totalItems` igual a zero, o resumo apresenta `emptyText` e não há botões
numéricos de página. A composição não se oculta automaticamente: a aplicação decide
se deve renderizar o paginador no estado vazio. O seletor de tamanho também segue
sua própria configuração de visibilidade e opções.

`disabled` e `loading` desabilitam a navegação e os controles de entrada. `loading`
também expõe o estado ocupado na composição e na navegação. O componente não
apresenta, por si só, uma mensagem de carregamento ou erro para os resultados.

O layout usa quebra de linha e adapta o alinhamento em larguras estreitas. `compact`
reduz espaçamento e tamanho tipográfico; ele não substitui a validação do layout da
aplicação em ampliação e reflow.

## `UiPaginationSummary`

Use este componente quando precisar do texto do intervalo sem os controles de
navegação.

| Input | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `pageIndex` | `number` | `0` | Índice controlado, começando em zero. |
| `pageSize` | `number` | `10` | Tamanho da página. |
| `totalItems` | `number` | `0` | Total de itens da consulta. |
| `formatSummary` | `UiPaginationSummaryFormatter` | Obrigatório | Função que formata o intervalo não vazio. |
| `emptyText` | `string` | Obrigatório | Texto exibido quando não há itens. |
| `visible` | `boolean` | `true` | Controla a renderização do resumo. |

Não possui outputs nem estado editável. Seu elemento de texto usa
`aria-live="polite"` e `aria-atomic="true"` para anunciar atualizações do resumo.

## Intervalo e tipos públicos

`UiPaginationRange` é passado à função de formatação do resumo. Ele contém:

| Propriedade | Significado |
| --- | --- |
| `pageIndex` | Índice da página, começando em zero. |
| `pageNumber` | Número da página, começando em um. |
| `pageSize` | Tamanho da página utilizado no cálculo. |
| `totalItems` | Total de itens. |
| `totalPages` | Quantidade total de páginas. |
| `start` | Posição inicial do intervalo, começando em um. |
| `end` | Posição final inclusiva do intervalo. |
| `empty` | Indica que não há itens. |

Para dados não vazios, `start` é `pageIndex * pageSize + 1`; `end` é o menor entre
`start + pageSize - 1` e `totalItems`. Em uma coleção vazia, `totalPages`, `start`,
`end` e `pageNumber` são `0`, e `empty` é `true`. A função de formatação não é
chamada para o estado vazio; nesse caso, o componente apresenta `emptyText`.

Quando o índice controlado excede o intervalo de páginas atual, o resumo limita o
intervalo que apresenta à última página válida. Isso não altera nem emite um novo
índice para a aplicação; mantenha o estado do consumidor consistente com os dados.

Tipos públicos diretamente relacionados:

- `UiPaginatorLabels`
- `UiPaginationLabels`
- `UiPaginationActionLabel`
- `UiPaginationAction`
- `UiPaginationControlPresentation`
- `UiPaginationControlTemplates`
- `UiPageSizeSelectorLabels`
- `UiPageJumpLabels`
- `UiPaginationSummaryLabels`
- `UiPaginationRange`
- `UiPaginationSummaryFormatter`

Os componentes `UiPagination`, `UiPageSizeSelector` e `UiPageJump` também são
exportados individualmente. Eles podem ser compostos separadamente quando a
aplicação precisar controlar essa composição; seus contratos não devem ser
confundidos com o output unificado de `UiPaginator`.

## Integração com dados e filtros

Para uma coleção local, a aplicação recorta os itens com o índice e o tamanho
controlados e fornece o total da coleção filtrada. Para uma consulta remota, os
outputs são sinais para buscar a página; a biblioteca não faz a requisição. Nesse
caso, `totalItems` deve representar o total filtrado no servidor e a lista deve
apresentar os itens retornados para a página solicitada.

Ao submeter novos filtros, normalmente reinicie `pageIndex` para `0` antes da
consulta. Se uma alteração externa reduzir o total enquanto a página atual estiver
além do último índice válido, a aplicação deve reiniciar ou limitar seu índice e
solicitar os dados correspondentes. A normalização visual do resumo não corrige o
estado do consumidor.

Durante uma consulta assíncrona, mantenha `loading` verdadeiro enquanto os dados
estiverem pendentes para evitar interações repetidas. Ao aceitar respostas fora de
ordem, proteja a aplicação para que uma consulta antiga não substitua os dados de
uma consulta mais recente. Decida também como apresentar resultados vazios e erros;
essas mensagens não são gerenciadas por `UiPaginator`.

No estado vazio, a aplicação pode ocultar `UiPaginator` e mostrar sua própria
mensagem, ou mantê-lo visível para aproveitar `emptyText`. A escolha depende do
fluxo da página. Não apresente o total da página carregada como se fosse o total
geral em paginação remota.

## Acessibilidade e apresentação

- Forneça `ariaLabel` para identificar a navegação e `ariaLabel`s descritivos para
  cada ação. A versão textual dos controles não substitui esses nomes acessíveis.
- O botão da página atual recebe `aria-current="page"`. A função `pageLabel` deve
  produzir nomes compreensíveis para cada número.
- Os controles de tamanho e salto usam labels associados aos respectivos campos;
  forneça textos claros e localizados.
- A apresentação por ícones mantém os nomes acessíveis configurados. Não dependa
  apenas de ícones, posição ou cor para comunicar a ação.
- O resumo anuncia alterações em uma região `aria-live` educada. Evite adicionar
  outra região viva com a mesma frase para anunciar a mesma atualização.
- `loading` marca a navegação como ocupada e desabilita os controles, mas não
  transfere o foco nem anuncia uma mensagem explicativa de carregamento. A aplicação
  deve oferecer esse feedback quando necessário.
- Verifique foco visível, contraste, ampliação e reflow no contexto consumidor. A
  paginação responsiva não corrige limitações de largura impostas por contêineres
  externos.

## Referências no repositório

- [API pública da biblioteca](../../../projects/shared-ui/src/public-api.ts)
- [Implementação de `UiPaginator`](../../../projects/shared-ui/src/lib/components/pagination/paginator.ts)
- [Template de `UiPaginator`](../../../projects/shared-ui/src/lib/components/pagination/paginator.html)
- [Implementação de `UiPaginationSummary`](../../../projects/shared-ui/src/lib/components/pagination/pagination-summary.ts)
- [Modelo público de paginação](../../../projects/shared-ui/src/lib/components/pagination/pagination.model.ts)
- [Testes de `UiPaginator`](../../../projects/shared-ui/src/lib/components/pagination/paginator.spec.ts)
- [Testes de `UiPaginationSummary`](../../../projects/shared-ui/src/lib/components/pagination/pagination-summary.spec.ts)
- [Demonstração de paginação no Component Lab](../../../projects/component-lab/src/app/pages/navigation/ui-pagination-page.html)
- [Demonstração de lista filtrada no Component Lab](../../../projects/component-lab/src/app/pages/data/filtered-list-page.html)

Veja também os [exemplos de paginação](../examples/pagination/).
