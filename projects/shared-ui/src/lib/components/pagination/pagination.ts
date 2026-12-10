import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  computed,
  input,
  numberAttribute,
  output,
} from '@angular/core';

import type {
  UiPaginationAction,
  UiPaginationControlPresentation,
  UiPaginationControlTemplates,
  UiPaginationLabels,
} from './pagination.model';
import {
  calculatePaginationRange,
  calculateTotalPages,
} from './pagination.utils';

const MAX_ALLOWED_VISIBLE_PAGES = 15;

@Component({
  selector: 'ui-pagination',
  imports: [NgTemplateOutlet],
  templateUrl: './pagination.html',
  styleUrl: './pagination.scss',
})
export class UiPagination {
  readonly pageIndex = input(0, { transform: numberAttribute });
  readonly pageSize = input(10, { transform: numberAttribute });
  readonly totalItems = input(0, { transform: numberAttribute });
  readonly maxVisiblePages = input(7, { transform: numberAttribute });
  readonly ariaLabel = input.required<string>();
  readonly labels = input.required<UiPaginationLabels>();
  readonly controlPresentation = input<UiPaginationControlPresentation>('text');
  readonly controlTemplates = input<UiPaginationControlTemplates>({});
  readonly disabled = input(false);
  readonly loading = input(false);

  readonly pageIndexChange = output<number>();

  protected readonly range = computed(() =>
    calculatePaginationRange(this.pageIndex(), this.pageSize(), this.totalItems()),
  );
  protected readonly totalPages = computed(() =>
    calculateTotalPages(this.totalItems(), this.pageSize()),
  );
  protected readonly currentPageIndex = computed(() => this.range().pageIndex);
  protected readonly resolvedMaxVisiblePages = computed(() => {
    const requested = this.maxVisiblePages();

    return Number.isSafeInteger(requested)
      ? Math.min(MAX_ALLOWED_VISIBLE_PAGES, Math.max(1, requested))
      : 7;
  });
  protected readonly pageItems = computed(() =>
    this.createPageItems(
      this.totalPages(),
      this.currentPageIndex(),
      this.resolvedMaxVisiblePages(),
    ),
  );
  protected readonly interactionsDisabled = computed(
    () => this.disabled() || this.loading(),
  );
  protected readonly canGoPrevious = computed(
    () => !this.interactionsDisabled() && this.currentPageIndex() > 0,
  );
  protected readonly canGoNext = computed(
    () =>
      !this.interactionsDisabled() &&
      this.totalPages() > 0 &&
      this.currentPageIndex() < this.totalPages() - 1,
  );

  protected controlTemplate(action: UiPaginationAction) {
    return this.controlTemplates()[action] ?? null;
  }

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
      this.interactionsDisabled() ||
      !Number.isSafeInteger(pageIndex) ||
      pageIndex < 0 ||
      pageIndex >= this.totalPages() ||
      pageIndex === this.currentPageIndex()
    ) {
      return;
    }

    this.pageIndexChange.emit(pageIndex);
  }

  private createPageItems(
    totalPages: number,
    currentPageIndex: number,
    maxVisiblePages: number,
  ): Array<number | null> {
    if (totalPages === 0) {
      return [];
    }

    if (totalPages <= maxVisiblePages) {
      return Array.from({ length: totalPages }, (_, index) => index);
    }

    const lastPageIndex = totalPages - 1;
    let pageIndexes: number[];

    if (maxVisiblePages === 1) {
      pageIndexes = [currentPageIndex];
    } else if (maxVisiblePages === 2) {
      pageIndexes =
        currentPageIndex === 0 || currentPageIndex === lastPageIndex
          ? [0, lastPageIndex]
          : currentPageIndex < lastPageIndex / 2
            ? [0, currentPageIndex]
            : [currentPageIndex, lastPageIndex];
    } else {
      const endRunSize = Math.ceil(maxVisiblePages / 2);

      if (currentPageIndex < endRunSize) {
        const startRunSize = maxVisiblePages - endRunSize;
        pageIndexes = [
          ...Array.from({ length: endRunSize }, (_, index) => index),
          ...Array.from(
            { length: startRunSize },
            (_, index) => totalPages - startRunSize + index,
          ),
        ];
      } else if (currentPageIndex >= totalPages - endRunSize) {
        const startRunSize = maxVisiblePages - endRunSize;
        pageIndexes = [
          ...Array.from({ length: startRunSize }, (_, index) => index),
          ...Array.from(
            { length: endRunSize },
            (_, index) => totalPages - endRunSize + index,
          ),
        ];
      } else {
        const innerPageCount = maxVisiblePages - 2;
        let start = Math.max(
          1,
          Math.min(
            currentPageIndex - Math.floor((innerPageCount - 1) / 2),
            lastPageIndex - innerPageCount,
          ),
        );
        let end = start + innerPageCount - 1;
        const leftGap = start - 1;
        const rightGap = lastPageIndex - end - 1;

        if (leftGap === 1) {
          start--;
        } else if (rightGap === 1) {
          start++;
        }

        end = start + innerPageCount - 1;
        pageIndexes = [
          0,
          ...Array.from({ length: innerPageCount }, (_, index) => start + index),
          lastPageIndex,
        ];

        if (currentPageIndex < start || currentPageIndex > end) {
          pageIndexes = [0, currentPageIndex, lastPageIndex];
        }
      }
    }

    return this.addEllipses([...new Set(pageIndexes)].sort((a, b) => a - b));
  }

  private addEllipses(pageIndexes: number[]): Array<number | null> {
    const items: Array<number | null> = [];
    let previousPageIndex: number | undefined;

    for (const pageIndex of pageIndexes) {
      if (previousPageIndex !== undefined) {
        if (pageIndex - previousPageIndex > 1) {
          items.push(null);
        }
      }

      items.push(pageIndex);
      previousPageIndex = pageIndex;
    }

    return items;
  }
}
