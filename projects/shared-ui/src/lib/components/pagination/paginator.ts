import { Component, computed, input, numberAttribute, output } from '@angular/core';

import type {
  UiPageJumpLabels,
  UiPaginationControlPresentation,
  UiPaginationControlTemplates,
  UiPaginationLabels,
  UiPaginationSummaryLabels,
  UiPageSizeSelectorLabels,
  UiPaginatorLabels,
} from './pagination.model';
import { UiPageJump } from './page-jump';
import { UiPageSizeSelector } from './page-size-selector';
import { UiPagination } from './pagination';
import { UiPaginationSummary } from './pagination-summary';

@Component({
  selector: 'ui-paginator',
  imports: [
    UiPagination,
    UiPageSizeSelector,
    UiPaginationSummary,
    UiPageJump,
  ],
  templateUrl: './paginator.html',
  styleUrl: './paginator.scss',
})
export class UiPaginator {
  readonly pageIndex = input(0, { transform: numberAttribute });
  readonly pageSize = input(10, { transform: numberAttribute });
  readonly totalItems = input(0, { transform: numberAttribute });
  readonly pageSizeOptions = input<readonly number[]>([10, 25, 50]);
  readonly labels = input.required<UiPaginatorLabels>();
  readonly maxVisiblePages = input(7, { transform: numberAttribute });
  readonly controlPresentation = input<UiPaginationControlPresentation>('text');
  readonly controlTemplates = input<UiPaginationControlTemplates>({});
  readonly showSummary = input(true);
  readonly showPageSizeSelector = input(true);
  readonly showPageJump = input(false);
  readonly disabled = input(false);
  readonly loading = input(false);
  readonly compact = input(false);

  readonly pageIndexChange = output<number>();
  readonly pageSizeChange = output<number>();

  protected readonly interactionDisabled = computed(
    () => this.disabled() || this.loading(),
  );

  protected paginationLabels(): UiPaginationLabels {
    return this.labels().pagination;
  }

  protected pageSizeLabels(): UiPageSizeSelectorLabels {
    return this.labels().pageSize;
  }

  protected pageJumpLabels(): UiPageJumpLabels {
    return this.labels().pageJump;
  }

  protected summaryLabels(): UiPaginationSummaryLabels {
    return this.labels().summary;
  }

  protected onPageIndexChange(pageIndex: number): void {
    this.pageIndexChange.emit(pageIndex);
  }

  protected onPageSizeChange(pageSize: number): void {
    this.pageSizeChange.emit(pageSize);
  }
}
