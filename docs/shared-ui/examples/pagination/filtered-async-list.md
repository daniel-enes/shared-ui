# Lista filtrada com consulta assíncrona

Este exemplo ilustra uma aplicação que consulta uma página remota. O método
`queryRecords` simula uma operação assíncrona e pertence ao consumidor; substitua-o
pelo serviço da aplicação. A resposta contém os itens da página solicitada e o total
geral correspondente aos filtros.

```ts
import { Component, computed, signal } from '@angular/core';
import { UiPaginator } from '@daniel-enes/shared-ui';
import type {
  UiPaginationRange,
  UiPaginatorLabels,
} from '@daniel-enes/shared-ui';

interface RecordItem {
  id: number;
  name: string;
}

interface RecordPage {
  items: readonly RecordItem[];
  totalItems: number;
}

type SearchState = 'idle' | 'loading' | 'results' | 'empty' | 'error';

const ALL_RECORDS: readonly RecordItem[] = Array.from(
  { length: 47 },
  (_, index) => ({ id: index + 1, name: `Registro ${index + 1}` }),
);

@Component({
  selector: 'app-filtered-records',
  imports: [UiPaginator],
  templateUrl: './filtered-records.html',
})
export class FilteredRecords {
  readonly searchText = signal('');
  readonly rows = signal<readonly RecordItem[]>([]);
  readonly totalItems = signal(0);
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly state = signal<SearchState>('idle');
  readonly errorMessage = signal('');
  readonly loading = computed(() => this.state() === 'loading');

  private requestVersion = 0;

  readonly paginatorLabels: UiPaginatorLabels = {
    ariaLabel: 'Paginação dos resultados',
    pagination: {
      pageLabel: page => `Página ${page}`,
      firstPage: { ariaLabel: 'Primeira página', text: 'Primeira' },
      previousPage: { ariaLabel: 'Página anterior', text: 'Anterior' },
      nextPage: { ariaLabel: 'Próxima página', text: 'Próxima' },
      lastPage: { ariaLabel: 'Última página', text: 'Última' },
    },
    pageSize: { label: 'Registros por página' },
    pageJump: { label: 'Ir para página', confirm: 'Ir' },
    summary: {
      format: (range: UiPaginationRange) =>
        `Exibindo ${range.start}–${range.end} de ${range.totalItems} registros`,
      emptyText: 'Nenhum registro encontrado',
    },
  };

  async search(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    this.pageIndex.set(0);
    this.rows.set([]);
    await this.loadPage(0, this.pageSize());
  }

  async onPageIndexChange(pageIndex: number): Promise<void> {
    this.pageIndex.set(pageIndex);
    await this.loadPage(pageIndex, this.pageSize());
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
    // O UiPaginator emite pageIndexChange(0) em seguida, iniciando a consulta.
  }

  private async loadPage(pageIndex: number, pageSize: number): Promise<void> {
    const requestVersion = ++this.requestVersion;
    this.state.set('loading');
    this.errorMessage.set('');

    try {
      const response = await this.queryRecords(
        this.searchText().trim(),
        pageIndex,
        pageSize,
      );

      if (requestVersion !== this.requestVersion) {
        return;
      }

      this.rows.set(response.items);
      this.totalItems.set(response.totalItems);
      this.state.set(response.totalItems > 0 ? 'results' : 'empty');
    } catch (error) {
      if (requestVersion !== this.requestVersion) {
        return;
      }

      this.errorMessage.set(
        error instanceof Error ? error.message : 'A consulta falhou.',
      );
      this.state.set('error');
    }
  }

  private async queryRecords(
    searchText: string,
    pageIndex: number,
    pageSize: number,
  ): Promise<RecordPage> {
    await new Promise<void>(resolve => setTimeout(resolve, 250));

    const filtered = ALL_RECORDS.filter(record =>
      record.name.toLowerCase().includes(searchText.toLowerCase()),
    );
    const start = pageIndex * pageSize;

    return {
      items: filtered.slice(start, start + pageSize),
      totalItems: filtered.length,
    };
  }
}
```

```html
<form (submit)="search($event)">
  <label for="record-search">Nome do registro</label>
  <input
    #searchInput
    id="record-search"
    [value]="searchText()"
    (input)="searchText.set(searchInput.value)"
  />
  <button type="submit">Pesquisar</button>
</form>

@if (loading()) {
  <p role="status">Carregando resultados…</p>
}

@if (rows().length > 0) {
  <ul>
    @for (row of rows(); track row.id) {
      <li>{{ row.name }}</li>
    }
  </ul>

  <ui-paginator
    [pageIndex]="pageIndex()"
    [pageSize]="pageSize()"
    [totalItems]="totalItems()"
    [labels]="paginatorLabels"
    [loading]="loading()"
    (pageIndexChange)="onPageIndexChange($event)"
    (pageSizeChange)="onPageSizeChange($event)"
  />
}

@if (state() === 'empty') {
  <p role="status">Nenhum registro corresponde aos filtros.</p>
}

@if (state() === 'error') {
  <p role="alert">{{ errorMessage() }}</p>
}
```

Uma consulta de página mantém os itens anteriores enquanto carrega; nesse período,
`loading` desabilita o paginador. Ao pesquisar filtros novos, o exemplo limpa os
itens anteriores e volta ao índice zero. A versão da requisição impede que uma
resposta antiga sobrescreva a mais recente.

Se a quantidade de registros puder diminuir sem uma nova pesquisa, limite ou
reinicie `pageIndex` e carregue a página válida: a normalização exibida pelo resumo
não atualiza o estado da aplicação. A demonstração integrada do Component Lab
apresenta também os estados de falha e de foco em
[Filtered List](../../../../projects/component-lab/src/app/pages/data/filtered-list-page.html).
