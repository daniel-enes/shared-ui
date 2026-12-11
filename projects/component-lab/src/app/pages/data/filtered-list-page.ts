import { Component, computed, signal, viewChild } from '@angular/core';
import { form } from '@angular/forms/signals';
import {
  FormDate,
  FormInput,
  FormSelect,
  type FormSelectOption,
  UiButton,
  UiFilterPanel,
  UiFilterPanelActions,
  UiPaginator,
  UiResultsRegion,
} from '@daniel-enes/shared-ui';
import type { UiPaginationRange, UiPaginatorLabels } from '@daniel-enes/shared-ui';

interface ListingFilters {
  requester: string;
  status: string;
  createdAfter: string;
}

type RequestStatus = 'open' | 'pending' | 'resolved';
type ResultsState = 'idle' | 'loading' | 'results' | 'empty' | 'error';

interface RequestRecord {
  id: number;
  requester: string;
  subject: string;
  status: RequestStatus;
  createdAt: string;
}

type SearchResponse =
  | { kind: 'records'; records: readonly RequestRecord[] }
  | { kind: 'error'; message: string };

const LOCAL_REQUESTS: readonly RequestRecord[] = [
  {
    id: 1001,
    requester: 'Ana Costa',
    subject: 'Acesso à conta',
    status: 'open',
    createdAt: '2026-01-08',
  },
  {
    id: 1002,
    requester: 'Bruno Lima',
    subject: 'Dúvida sobre cobrança',
    status: 'pending',
    createdAt: '2026-01-14',
  },
  {
    id: 1003,
    requester: 'Carla Souza',
    subject: 'Atualização cadastral',
    status: 'resolved',
    createdAt: '2026-01-22',
  },
  {
    id: 1004,
    requester: 'Diego Martins',
    subject: 'Solicitação de reembolso',
    status: 'open',
    createdAt: '2026-02-02',
  },
  {
    id: 1005,
    requester: 'Elisa Rocha',
    subject: 'Problema no pagamento',
    status: 'pending',
    createdAt: '2026-02-11',
  },
  {
    id: 1006,
    requester: 'Felipe Alves',
    subject: 'Alteração de endereço',
    status: 'resolved',
    createdAt: '2026-02-19',
  },
  {
    id: 1007,
    requester: 'Gabriela Nunes',
    subject: 'Acesso à conta',
    status: 'open',
    createdAt: '2026-03-03',
  },
  {
    id: 1008,
    requester: 'Henrique Melo',
    subject: 'Dúvida sobre cobrança',
    status: 'pending',
    createdAt: '2026-03-15',
  },
  {
    id: 1009,
    requester: 'Isabela Freitas',
    subject: 'Atualização cadastral',
    status: 'resolved',
    createdAt: '2026-03-24',
  },
  {
    id: 1010,
    requester: 'João Ribeiro',
    subject: 'Solicitação de reembolso',
    status: 'open',
    createdAt: '2026-04-04',
  },
  {
    id: 1011,
    requester: 'Ana Costa',
    subject: 'Problema no pagamento',
    status: 'pending',
    createdAt: '2026-04-17',
  },
  {
    id: 1012,
    requester: 'Bruno Lima',
    subject: 'Alteração de endereço',
    status: 'resolved',
    createdAt: '2026-04-28',
  },
];

const SEARCH_DELAY_MS = 350;

const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  open: 'Aberta',
  pending: 'Em análise',
  resolved: 'Concluída',
};

const PAGINATOR_LABELS: UiPaginatorLabels = {
  ariaLabel: 'Paginação das solicitações encontradas',
  pagination: {
    pageLabel: pageNumber => `Página ${pageNumber}`,
    firstPage: { ariaLabel: 'Primeira página', text: 'Primeira' },
    previousPage: { ariaLabel: 'Página anterior', text: 'Anterior' },
    nextPage: { ariaLabel: 'Próxima página', text: 'Próxima' },
    lastPage: { ariaLabel: 'Última página', text: 'Última' },
  },
  pageSize: {
    label: 'Solicitações por página',
    optionLabel: pageSize => `${pageSize} por página`,
  },
  pageJump: { label: 'Ir para página', confirm: 'Ir' },
  summary: {
    format: (range: UiPaginationRange) =>
      `Exibindo ${range.start}–${range.end} de ${range.totalItems} solicitações`,
    emptyText: 'Nenhuma solicitação encontrada.',
  },
};

function filterRequests(filters: ListingFilters): readonly RequestRecord[] {
  const requester = filters.requester.trim().toLowerCase();

  return LOCAL_REQUESTS.filter(record => {
    const matchesRequester =
      requester === '' || record.requester.toLowerCase().includes(requester);
    const matchesStatus = filters.status === '' || record.status === filters.status;
    const matchesDate =
      filters.createdAfter === '' || record.createdAt >= filters.createdAfter;

    return matchesRequester && matchesStatus && matchesDate;
  });
}

@Component({
  selector: 'app-filtered-list-page',
  imports: [
    FormDate,
    FormInput,
    FormSelect,
    UiButton,
    UiFilterPanel,
    UiFilterPanelActions,
    UiPaginator,
    UiResultsRegion,
  ],
  templateUrl: './filtered-list-page.html',
  styleUrl: './filtered-list-page.scss',
})
export class FilteredListPage {
  private readonly resultsRegion = viewChild(UiResultsRegion);
  private requestVersion = 0;

  protected readonly filters = signal<ListingFilters>({
    requester: '',
    status: '',
    createdAfter: '',
  });
  protected readonly filtersForm = form(this.filters);
  protected readonly activeFilterCount = computed(() => {
    const filters = this.filters();

    return (
      Number(filters.requester.trim() !== '') +
      Number(filters.status !== '') +
      Number(filters.createdAfter !== '')
    );
  });
  protected readonly activeFilterCountLabel = computed(() => {
    const count = this.activeFilterCount();

    if (count === 0) {
      return '';
    }

    return count === 1 ? '1 filtro ativo' : `${count} filtros ativos`;
  });

  protected readonly statusOptions: readonly FormSelectOption[] = [
    { label: 'Aberta', value: 'open' },
    { label: 'Em análise', value: 'pending' },
    { label: 'Concluída', value: 'resolved' },
  ];
  protected readonly statusLabels = REQUEST_STATUS_LABELS;
  protected readonly pageSizeOptions = [5, 10, 20];
  protected readonly paginatorLabels = PAGINATOR_LABELS;
  protected readonly pageIndex = signal(0);
  protected readonly pageSize = signal(5);
  protected readonly resultsState = signal<ResultsState>('idle');
  protected readonly records = signal<readonly RequestRecord[]>([]);
  protected readonly errorMessage = signal('');
  protected readonly simulateFailure = signal(false);
  protected readonly busy = computed(() => this.resultsState() === 'loading');
  protected readonly showPaginator = computed(
    () => this.resultsState() === 'results' || this.resultsState() === 'empty',
  );
  protected readonly visibleRecords = computed(() => {
    const start = this.pageIndex() * this.pageSize();

    return this.records().slice(start, start + this.pageSize());
  });

  async search(event: Event): Promise<void> {
    event.preventDefault();

    const requestVersion = ++this.requestVersion;
    const filters = { ...this.filters() };
    const simulateFailure = this.simulateFailure();

    this.pageIndex.set(0);
    this.records.set([]);
    this.errorMessage.set('');
    this.resultsState.set('loading');

    const response = await this.queryRequests(filters, simulateFailure);

    if (requestVersion !== this.requestVersion) {
      return;
    }

    if (response.kind === 'error') {
      this.errorMessage.set(response.message);
      this.resultsState.set('error');
    } else {
      this.records.set(response.records);
      this.resultsState.set(response.records.length > 0 ? 'results' : 'empty');
    }

    this.resultsRegion()?.focus();
  }

  protected clearFilters(): void {
    this.requestVersion++;
    this.filters.set({ requester: '', status: '', createdAfter: '' });
    this.pageIndex.set(0);
    this.records.set([]);
    this.errorMessage.set('');
    this.resultsState.set('idle');
  }

  protected onSimulateFailureChange(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.simulateFailure.set(event.currentTarget.checked);
    }
  }

  protected onPageIndexChange(pageIndex: number): void {
    this.pageIndex.set(pageIndex);
  }

  protected onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
  }

  private async queryRequests(
    filters: ListingFilters,
    simulateFailure: boolean,
  ): Promise<SearchResponse> {
    await new Promise<void>(resolve => setTimeout(resolve, SEARCH_DELAY_MS));

    if (simulateFailure) {
      return {
        kind: 'error',
        message: 'A consulta local simulou uma falha. Desative a opção e tente novamente.',
      };
    }

    return { kind: 'records', records: filterRequests(filters) };
  }
}
