import {
  Component,
  computed,
  inject,
  input,
  model,
  numberAttribute,
} from '@angular/core';

import { UniqueIdService } from '../../forms/services/unique-id.service';

@Component({
  selector: 'ui-filter-panel',
  templateUrl: './filter-panel.html',
  styleUrl: './filter-panel.scss',
})
export class UiFilterPanel {
  private readonly idService = inject(UniqueIdService);
  private readonly generatedId = this.idService.generate('filter-panel');

  readonly title = input.required<string>();
  readonly expanded = model(true);
  readonly activeFilterCount = input<
    number | undefined,
    number | string | null | undefined
  >(undefined, {
    transform: value =>
      value === null || value === undefined ? undefined : numberAttribute(value),
  });
  readonly maxWidth = input('44rem');

  readonly contentId = `${this.generatedId}-content`;

  readonly activeFilterCountLabel = computed(() => {
    const count = this.activeFilterCount();

    if (count === undefined || !Number.isFinite(count) || count <= 0) {
      return null;
    }

    return count === 1 ? '1 filtro ativo' : `${count} filtros ativos`;
  });
}
