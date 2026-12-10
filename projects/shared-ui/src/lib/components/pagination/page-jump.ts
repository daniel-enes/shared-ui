import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  output,
} from '@angular/core';

import { UniqueIdService } from '../../forms/services/unique-id.service';

import type { UiPageJumpLabels } from './pagination.model';
import {
  calculatePaginationRange,
  calculateTotalPages,
} from './pagination.utils';

@Component({
  selector: 'ui-page-jump',
  templateUrl: './page-jump.html',
  styleUrl: './page-jump.scss',
})
export class UiPageJump {
  private readonly idService = inject(UniqueIdService);
  protected readonly inputId = this.idService.generate('page-jump');

  readonly pageIndex = input(0, { transform: numberAttribute });
  readonly pageSize = input(10, { transform: numberAttribute });
  readonly totalItems = input(0, { transform: numberAttribute });
  readonly labels = input.required<UiPageJumpLabels>();
  readonly disabled = input(false);

  readonly pageIndexChange = output<number>();

  protected readonly range = computed(() =>
    calculatePaginationRange(this.pageIndex(), this.pageSize(), this.totalItems()),
  );
  protected readonly totalPages = computed(() =>
    calculateTotalPages(this.totalItems(), this.pageSize()),
  );
  protected readonly draftPage = linkedSignal(() =>
    this.range().empty ? '' : String(this.range().pageNumber),
  );
  protected readonly interactionsDisabled = computed(
    () => this.disabled() || this.totalPages() === 0,
  );
  protected readonly validPageNumber = computed(() => {
    const pageNumber = Number(this.draftPage());

    return (
      Number.isSafeInteger(pageNumber) &&
      pageNumber >= 1 &&
      pageNumber <= this.totalPages()
    );
  });
  protected readonly canSubmit = computed(() => {
    const pageNumber = Number(this.draftPage());

    return (
      !this.interactionsDisabled() &&
      this.validPageNumber() &&
      pageNumber - 1 !== this.range().pageIndex
    );
  });

  protected updateDraftPage(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.draftPage.set(event.currentTarget.value);
    }
  }

  protected submitPage(event: Event): void {
    event.preventDefault();

    if (!this.canSubmit()) {
      return;
    }

    this.pageIndexChange.emit(Number(this.draftPage()) - 1);
  }
}
