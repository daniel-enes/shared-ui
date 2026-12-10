import {
  Component,
  computed,
  inject,
  input,
  numberAttribute,
  output,
} from '@angular/core';

import { UniqueIdService } from '../../forms/services/unique-id.service';

import {
  DEFAULT_UI_PAGINATION_LABELS,
} from './pagination-labels.model';
import type { UiPaginationLabels } from './pagination-labels.model';

@Component({
  selector: 'ui-pagination',
  templateUrl: './pagination.html',
  styleUrl: './pagination.scss',
})
export class UiPagination {
  private readonly idService = inject(UniqueIdService);
  protected readonly pageSizeSelectId = this.idService.generate('pagination-page-size');

  readonly pageIndex = input(0, { transform: numberAttribute });
  readonly pageSize = input(10, { transform: numberAttribute });
  readonly totalItems = input(0, { transform: numberAttribute });
  readonly pageSizeOptions = input<readonly number[]>([]);
  readonly ariaLabel = input('Paginação');
  readonly labels = input<Partial<UiPaginationLabels>>({});

  readonly pageIndexChange = output<number>();
  readonly pageSizeChange = output<number>();

  protected readonly resolvedLabels = computed<UiPaginationLabels>(() => ({
    ...DEFAULT_UI_PAGINATION_LABELS,
    ...this.labels(),
  }));

  protected readonly normalizedPageSize = computed(() => {
    const value = this.pageSize();
    return Number.isSafeInteger(value) && value > 0 ? value : 1;
  });

  protected readonly normalizedTotalItems = computed(() => {
    const value = this.totalItems();
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  });

  protected readonly totalPages = computed(() =>
    Math.ceil(this.normalizedTotalItems() / this.normalizedPageSize()),
  );

  protected readonly currentPageIndex = computed(() => {
    const lastPageIndex = Math.max(0, this.totalPages() - 1);
    const requestedPageIndex = this.pageIndex();
    const normalizedPageIndex =
      Number.isSafeInteger(requestedPageIndex) && requestedPageIndex > 0
        ? requestedPageIndex
        : 0;

    return Math.min(normalizedPageIndex, lastPageIndex);
  });

  protected readonly pageItems = computed<Array<number | null>>(() => {
    const totalPages = this.totalPages();

    if (totalPages === 0) {
      return [];
    }

    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index);
    }

    const currentPageIndex = this.currentPageIndex();
    const visiblePageIndexes = new Set<number>([0, totalPages - 1]);

    for (
      let index = Math.max(0, currentPageIndex - 1);
      index <= Math.min(totalPages - 1, currentPageIndex + 1);
      index++
    ) {
      visiblePageIndexes.add(index);
    }

    const sortedPageIndexes = [...visiblePageIndexes].sort((a, b) => a - b);
    const items: Array<number | null> = [];
    let previousPageIndex: number | undefined;

    for (const pageIndex of sortedPageIndexes) {
      if (previousPageIndex === undefined) {
        items.push(pageIndex);
        previousPageIndex = pageIndex;
        continue;
      }

      const missingPages = pageIndex - previousPageIndex - 1;

      if (missingPages === 1) {
        items.push(previousPageIndex + 1);
      } else if (missingPages > 1) {
        items.push(null);
      }

      items.push(pageIndex);
      previousPageIndex = pageIndex;
    }

    return items;
  });

  protected readonly pageSizeOptionsWithCurrent = computed(() => {
    const options = new Set<number>();

    for (const option of this.pageSizeOptions()) {
      if (Number.isSafeInteger(option) && option > 0) {
        options.add(option);
      }
    }

    if (options.size === 0) {
      return [];
    }

    options.add(this.normalizedPageSize());
    return [...options].sort((a, b) => a - b);
  });

  protected readonly summaryText = computed(() => {
    const totalItems = this.normalizedTotalItems();

    if (totalItems === 0) {
      return this.resolvedLabels().emptySummary;
    }

    const start = this.currentPageIndex() * this.normalizedPageSize() + 1;
    const end = Math.min(start + this.normalizedPageSize() - 1, totalItems);

    return this.formatLabel(this.resolvedLabels().rangeSummary, {
      start,
      end,
      total: totalItems,
    });
  });

  protected readonly canGoPrevious = computed(
    () => this.totalPages() > 0 && this.currentPageIndex() > 0,
  );

  protected readonly canGoNext = computed(
    () =>
      this.totalPages() > 0 &&
      this.currentPageIndex() < this.totalPages() - 1,
  );

  protected goToFirstPage(): void {
    this.requestPage(0);
  }

  protected goToPreviousPage(): void {
    this.requestPage(this.currentPageIndex() - 1);
  }

  protected goToNextPage(): void {
    this.requestPage(this.currentPageIndex() + 1);
  }

  protected goToLastPage(): void {
    this.requestPage(this.totalPages() - 1);
  }

  protected requestPage(pageIndex: number): void {
    if (
      !Number.isSafeInteger(pageIndex) ||
      pageIndex < 0 ||
      pageIndex >= this.totalPages() ||
      pageIndex === this.currentPageIndex()
    ) {
      return;
    }

    this.pageIndexChange.emit(pageIndex);
  }

  protected changePageSize(event: Event): void {
    if (!(event.currentTarget instanceof HTMLSelectElement)) {
      return;
    }

    const pageSize = Number(event.currentTarget.value);

    if (
      !this.pageSizeOptionsWithCurrent().includes(pageSize) ||
      pageSize === this.normalizedPageSize()
    ) {
      return;
    }

    this.pageSizeChange.emit(pageSize);
    this.pageIndexChange.emit(0);
  }

  protected pageLabel(pageNumber: number): string {
    return this.formatLabel(this.resolvedLabels().page, { page: pageNumber });
  }

  private formatLabel(
    template: string,
    values: Partial<Record<string, number>>,
  ): string {
    return template.replace(/\{(page|start|end|total)\}/g, (placeholder, key: string) =>
      String(values[key] ?? placeholder),
    );
  }
}
