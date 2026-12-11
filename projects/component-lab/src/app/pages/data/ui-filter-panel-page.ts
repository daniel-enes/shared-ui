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
  UiResultsRegion,
} from '@daniel-enes/shared-ui';

interface FilterModel {
  name: string;
  status: string;
  createdAfter: string;
}

interface DemoRecord {
  id: number;
  name: string;
  status: string;
  createdAt: string;
}

type SearchOutcome = 'results' | 'empty' | 'error';
type ResultsState = 'idle' | 'loading' | 'results' | 'empty' | 'error';

const DEMO_RECORDS: readonly DemoRecord[] = [
  { id: 1, name: 'Ana Costa', status: 'active', createdAt: '2026-03-12' },
  { id: 2, name: 'Bruno Lima', status: 'pending', createdAt: '2026-05-04' },
  { id: 3, name: 'Carla Souza', status: 'active', createdAt: '2026-08-19' },
];

const SEARCH_DELAY_MS = 350;

@Component({
  selector: 'app-ui-filter-panel-page',
  imports: [
    FormDate,
    FormInput,
    FormSelect,
    UiButton,
    UiFilterPanel,
    UiFilterPanelActions,
    UiResultsRegion,
  ],
  templateUrl: './ui-filter-panel-page.html',
  styleUrl: './ui-filter-panel-page.scss',
})
export class UiFilterPanelPage {
  private readonly resultsRegion = viewChild(UiResultsRegion);

  protected readonly model = signal<FilterModel>({
    name: '',
    status: '',
    createdAfter: '',
  });
  protected readonly filtersForm = form(this.model);
  protected readonly expanded = signal(true);
  protected readonly showAdditionalFilters = signal(true);
  protected readonly maxWidth = signal('44rem');
  protected readonly searchOutcome = signal<SearchOutcome>('results');
  protected readonly resultsState = signal<ResultsState>('idle');
  protected readonly records = signal<readonly DemoRecord[]>([]);
  protected readonly errorMessage = signal('');

  protected readonly activeFilterCount = computed(() => {
    const filters = this.model();
    const count = Number(filters.name.trim() !== '');

    if (!this.showAdditionalFilters()) {
      return count;
    }

    return count + Number(filters.status !== '') + Number(filters.createdAfter !== '');
  });

  protected readonly activeFilterCountLabel = computed(() => {
    const count = this.activeFilterCount();

    if (count === 0) {
      return '';
    }

    return count === 1 ? '1 filtro ativo' : `${count} filtros ativos`;
  });

  protected readonly busy = computed(() => this.resultsState() === 'loading');

  protected readonly statuses: readonly FormSelectOption[] = [
    { label: 'Ativo', value: 'active' },
    { label: 'Pendente', value: 'pending' },
  ];

  protected readonly maxWidthOptions = [
    { label: 'Compacta — 32rem', value: '32rem' },
    { label: 'Padrão — 44rem', value: '44rem' },
    { label: 'Ampla — 60rem', value: '60rem' },
  ] as const;

  async onSearch(event: Event): Promise<void> {
    event.preventDefault();
    this.resultsState.set('loading');
    this.errorMessage.set('');
    this.records.set([]);

    await new Promise<void>(resolve => setTimeout(resolve, SEARCH_DELAY_MS));

    const outcome = this.searchOutcome();

    if (outcome === 'error') {
      this.errorMessage.set('A pesquisa simulada não foi concluída. Tente novamente.');
      this.resultsState.set('error');
    } else {
      const records = outcome === 'empty' ? [] : this.findRecords();
      this.records.set(records);
      this.resultsState.set(records.length > 0 ? 'results' : 'empty');
    }

    this.resultsRegion()?.focus();
  }

  protected clearFilters(): void {
    this.model.set({ name: '', status: '', createdAfter: '' });
    this.resultsState.set('idle');
    this.records.set([]);
    this.errorMessage.set('');
  }

  protected onOutcomeChange(event: Event): void {
    const value = (event.currentTarget as HTMLSelectElement).value;

    if (value === 'results' || value === 'empty' || value === 'error') {
      this.searchOutcome.set(value);
    }
  }

  protected onAdvancedFiltersChange(event: Event): void {
    this.showAdditionalFilters.set(
      (event.currentTarget as HTMLInputElement).checked,
    );
  }

  protected onMaxWidthChange(event: Event): void {
    const value = (event.currentTarget as HTMLSelectElement).value;
    const option = this.maxWidthOptions.find(item => item.value === value);

    if (option) {
      this.maxWidth.set(option.value);
    }
  }

  private findRecords(): readonly DemoRecord[] {
    const filters = this.model();
    const useAdvancedFilters = this.showAdditionalFilters();

    return DEMO_RECORDS.filter(record => {
      const matchesName = record.name
        .toLowerCase()
        .includes(filters.name.trim().toLowerCase());
      const matchesStatus =
        !useAdvancedFilters || !filters.status || record.status === filters.status;
      const matchesDate =
        !useAdvancedFilters ||
        !filters.createdAfter ||
        record.createdAt >= filters.createdAfter;

      return matchesName && matchesStatus && matchesDate;
    });
  }
}
