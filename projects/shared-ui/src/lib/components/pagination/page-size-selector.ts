import {
  Component,
  computed,
  inject,
  input,
  numberAttribute,
  output,
} from '@angular/core';

import { UniqueIdService } from '../../forms/services/unique-id.service';

import type { UiPageSizeSelectorLabels } from './pagination.model';
import { normalizePageSize } from './pagination.utils';

@Component({
  selector: 'ui-page-size-selector',
  templateUrl: './page-size-selector.html',
  styleUrl: './page-size-selector.scss',
})
export class UiPageSizeSelector {
  private readonly idService = inject(UniqueIdService);
  protected readonly selectId = this.idService.generate('page-size');

  readonly pageSize = input(10, { transform: numberAttribute });
  readonly pageSizeOptions = input<readonly number[]>([10, 25, 50]);
  readonly labels = input.required<UiPageSizeSelectorLabels>();
  readonly visible = input(true);
  readonly disabled = input(false);

  readonly pageSizeChange = output<number>();
  readonly pageIndexChange = output<number>();

  protected readonly normalizedPageSize = computed(() =>
    normalizePageSize(this.pageSize()),
  );
  protected readonly options = computed(() => {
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

  protected optionLabel(pageSize: number): string | number {
    return this.labels().optionLabel?.(pageSize) ?? pageSize;
  }

  protected changePageSize(event: Event): void {
    if (
      this.disabled() ||
      !(event.currentTarget instanceof HTMLSelectElement)
    ) {
      return;
    }

    const pageSize = Number(event.currentTarget.value);

    if (
      !this.options().includes(pageSize) ||
      pageSize === this.normalizedPageSize()
    ) {
      return;
    }

    this.pageSizeChange.emit(pageSize);
    this.pageIndexChange.emit(0);
  }
}
