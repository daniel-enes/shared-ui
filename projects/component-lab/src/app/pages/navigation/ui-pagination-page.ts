import { computed, Component, signal } from '@angular/core';
import {
  UiPageJump,
  UiPageSizeSelector,
  UiPagination,
  UiPaginationSummary,
  UiPaginator,
} from '@daniel-enes/shared-ui';
import type {
  UiPaginationControlPresentation,
  UiPaginationLabels,
  UiPaginationRange,
  UiPaginatorLabels,
} from '@daniel-enes/shared-ui';

interface DemoRecord {
  id: number;
  name: string;
  status: 'Active' | 'Pending';
}

function createPaginationLabels(): UiPaginationLabels {
  return {
    pageLabel: pageNumber => `Página ${pageNumber}`,
    firstPage: {
      ariaLabel: 'Primeira página',
      text: 'Primeira',
      tooltip: 'Ir para a primeira página',
    },
    previousPage: {
      ariaLabel: 'Página anterior',
      text: 'Anterior',
      tooltip: 'Ir para a página anterior',
    },
    nextPage: {
      ariaLabel: 'Próxima página',
      text: 'Próxima',
      tooltip: 'Ir para a próxima página',
    },
    lastPage: {
      ariaLabel: 'Última página',
      text: 'Última',
      tooltip: 'Ir para a última página',
    },
  };
}

const PAGINATOR_LABELS: UiPaginatorLabels = {
  ariaLabel: 'Navegação de registros',
  pagination: createPaginationLabels(),
  pageSize: { label: 'Itens por página' },
  pageJump: { label: 'Ir para página', confirm: 'Ir' },
  summary: {
    format: ({ start, end, totalItems }) =>
      `Exibindo ${start}–${end} de ${totalItems} registros`,
    emptyText: 'Nenhum registro',
  },
};

const TABLE_PAGINATOR_LABELS: UiPaginatorLabels = {
  ...PAGINATOR_LABELS,
  ariaLabel: 'Paginação da tabela administrativa',
  pagination: createPaginationLabels(),
  pageSize: {
    label: 'Linhas por página',
    optionLabel: size => `${size} linhas`,
  },
  pageJump: { label: 'Ir para página da tabela', confirm: 'Ir' },
  summary: {
    format: (range: UiPaginationRange) =>
      `Mostrando ${range.start}–${range.end} de ${range.totalItems} usuários`,
    emptyText: 'Nenhum usuário encontrado',
  },
};

@Component({
  selector: 'app-ui-pagination-page',
  imports: [
    UiPagination,
    UiPageSizeSelector,
    UiPaginationSummary,
    UiPageJump,
    UiPaginator,
  ],
  templateUrl: './ui-pagination-page.html',
})
export class UiPaginationPage {
  protected readonly labels = PAGINATOR_LABELS;
  protected readonly tableLabels = TABLE_PAGINATOR_LABELS;
  protected readonly paginationLabels = createPaginationLabels();
  protected readonly pageSizeLabels = { label: 'Itens por página' };
  protected readonly pageJumpLabels = {
    label: 'Ir para página',
    confirm: 'Ir',
  };
  protected readonly summaryFormatter = (range: UiPaginationRange): string =>
    `Página ${range.pageNumber}: registros ${range.start} a ${range.end}, total de ${range.totalItems}`;

  protected readonly summaryPageIndex = signal(1);
  protected readonly simplePageIndex = signal(0);
  protected readonly iconPageIndex = signal(0);
  protected readonly pageSizePageIndex = signal(2);
  protected readonly pageSizeValue = signal(10);
  protected readonly pageSizeOptions = [5, 10, 20, 50];
  protected readonly tablePageSizeOptions = [5, 10, 20];
  protected readonly adminPageSizeOptions = [10, 25, 50];
  protected readonly jumpPageIndex = signal(1);
  protected readonly composedPaginatorPageIndex = signal(3);
  protected readonly composedPaginatorPageSize = signal(10);
  protected readonly statePaginatorPageIndex = signal(3);
  protected readonly statePaginatorPageSize = signal(10);
  protected readonly showPageJump = signal(true);
  protected readonly maxPageIndex = signal(0);
  protected readonly maxVisiblePageCount = signal(5);
  protected readonly disabled = signal(false);
  protected readonly loading = signal(false);

  protected readonly records: DemoRecord[] = Array.from(
    { length: 43 },
    (_, index) => {
      const status: DemoRecord['status'] =
        index % 4 === 0 ? 'Pending' : 'Active';

      return {
        id: index + 1,
        name: `Usuário ${String(index + 1).padStart(3, '0')}`,
        status,
      };
    },
  );
  protected readonly localTablePageIndex = signal(0);
  protected readonly localTablePageSize = signal(10);
  protected readonly localVisibleRecords = computed(() => {
    const start = this.localTablePageIndex() * this.localTablePageSize();
    return this.records.slice(start, start + this.localTablePageSize());
  });
  protected readonly adminTablePageIndex = signal(0);
  protected readonly adminTablePageSize = signal(10);
  protected readonly adminVisibleRecords = computed(() => {
    const start = this.adminTablePageIndex() * this.adminTablePageSize();
    return this.records.slice(start, start + this.adminTablePageSize());
  });
  protected readonly events = signal<string[]>([]);

  protected readonly textPresentation: UiPaginationControlPresentation = 'text';
  protected readonly iconPresentation: UiPaginationControlPresentation = 'icon';

  protected onSimplePageIndexChange(pageIndex: number): void {
    this.simplePageIndex.set(pageIndex);
    this.recordEvent(`Text controls: pageIndexChange(${pageIndex})`);
  }

  protected onIconPageIndexChange(pageIndex: number): void {
    this.iconPageIndex.set(pageIndex);
    this.recordEvent(`Icon controls: pageIndexChange(${pageIndex})`);
  }

  protected onPageSizeIndexChange(pageIndex: number): void {
    this.pageSizePageIndex.set(pageIndex);
    this.recordEvent(`Page size selector: pageIndexChange(${pageIndex})`);
  }

  protected onPageSizeChange(pageSize: number): void {
    this.pageSizeValue.set(pageSize);
    this.recordEvent(`Page size selector: pageSizeChange(${pageSize})`);
  }

  protected onJumpPageIndexChange(pageIndex: number): void {
    this.jumpPageIndex.set(pageIndex);
    this.recordEvent(`Page jump: pageIndexChange(${pageIndex})`);
  }

  protected onComposedPaginatorPageIndexChange(pageIndex: number): void {
    this.composedPaginatorPageIndex.set(pageIndex);
    this.recordEvent(`UiPaginator completo: pageIndexChange(${pageIndex})`);
  }

  protected onComposedPaginatorPageSizeChange(pageSize: number): void {
    this.composedPaginatorPageSize.set(pageSize);
    this.recordEvent(`UiPaginator completo: pageSizeChange(${pageSize})`);
  }

  protected onStatePaginatorPageIndexChange(pageIndex: number): void {
    this.statePaginatorPageIndex.set(pageIndex);
    this.recordEvent(`Estados disabled/loading: pageIndexChange(${pageIndex})`);
  }

  protected onStatePaginatorPageSizeChange(pageSize: number): void {
    this.statePaginatorPageSize.set(pageSize);
    this.recordEvent(`Estados disabled/loading: pageSizeChange(${pageSize})`);
  }

  protected onMaxPageIndexChange(pageIndex: number): void {
    this.maxPageIndex.set(pageIndex);
  }

  protected onMaxVisiblePageCountChange(event: Event): void {
    if (event.currentTarget instanceof HTMLSelectElement) {
      const value = Number(event.currentTarget.value);
      if ([5, 7, 10].includes(value)) {
        this.maxVisiblePageCount.set(value);
      }
    }
  }

  protected onLocalTablePageIndexChange(pageIndex: number): void {
    this.localTablePageIndex.set(pageIndex);
  }

  protected onLocalTablePageSizeChange(pageSize: number): void {
    this.localTablePageSize.set(pageSize);
  }

  protected onAdminTablePageIndexChange(pageIndex: number): void {
    this.adminTablePageIndex.set(pageIndex);
  }

  protected onAdminTablePageSizeChange(pageSize: number): void {
    this.adminTablePageSize.set(pageSize);
  }

  protected togglePageJump(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.showPageJump.set(event.currentTarget.checked);
    }
  }

  protected toggleDisabled(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.disabled.set(event.currentTarget.checked);
    }
  }

  protected toggleLoading(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.loading.set(event.currentTarget.checked);
    }
  }

  private recordEvent(event: string): void {
    this.events.update(events => [...events, event].slice(-10));
  }
}
