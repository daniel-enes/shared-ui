import { Component, computed, input, numberAttribute } from '@angular/core';

import type {
  UiPaginationSummaryFormatter,
} from './pagination.model';
import { calculatePaginationRange } from './pagination.utils';

@Component({
  selector: 'ui-pagination-summary',
  templateUrl: './pagination-summary.html',
  styleUrl: './pagination-summary.scss',
})
export class UiPaginationSummary {
  readonly pageIndex = input(0, { transform: numberAttribute });
  readonly pageSize = input(10, { transform: numberAttribute });
  readonly totalItems = input(0, { transform: numberAttribute });
  readonly formatSummary = input.required<UiPaginationSummaryFormatter>();
  readonly emptyText = input.required<string>();
  readonly visible = input(true);

  protected readonly text = computed(() => {
    const range = calculatePaginationRange(
      this.pageIndex(),
      this.pageSize(),
      this.totalItems(),
    );

    return range.empty ? this.emptyText() : this.formatSummary()(range);
  });
}
