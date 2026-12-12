# Resumo independente de paginação

`UiPaginationSummary` apresenta somente o intervalo atual. A aplicação controla
seus valores e fornece as frases localizadas, inclusive o texto do estado vazio.

```ts
import { Component, signal } from '@angular/core';
import { UiPaginationSummary } from '@daniel-enes/shared-ui';
import type {
  UiPaginationSummaryFormatter,
} from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-results-count',
  imports: [UiPaginationSummary],
  template: `
    <ui-pagination-summary
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [totalItems]="totalItems()"
      [formatSummary]="formatSummary"
      emptyText="Nenhum resultado encontrado"
      [visible]="showSummary()"
    />
  `,
})
export class ResultsCount {
  readonly pageIndex = signal(2);
  readonly pageSize = signal(20);
  readonly totalItems = signal(127);
  readonly showSummary = signal(true);

  readonly formatSummary: UiPaginationSummaryFormatter = range =>
    `Exibindo ${range.start}–${range.end} de ${range.totalItems} resultados`;
}
```

Com esses valores, o texto é “Exibindo 41–60 de 127 resultados”. Quando
`totalItems` passar a `0`, o componente apresenta `emptyText`, sem chamar a função
de formatação. A região de texto usa `aria-live="polite"` e `aria-atomic="true"`;
não duplique o mesmo anúncio em outra região viva.
