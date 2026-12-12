# Filtered, paginated results

This standalone example keeps filter values, querying, results, errors, and
pagination in the consumer. It composes real Shared-UI controls and focuses
the results region only after the user-requested query completes.

```ts
import { Component, computed, signal, viewChild } from '@angular/core';
import { form } from '@angular/forms/signals';
import {
  FormInput,
  UiButton,
  UiFilterPanel,
  UiFilterPanelActions,
  UiPaginator,
  UiResultsRegion,
} from '@daniel-enes/shared-ui';
import type {
  UiPaginationRange,
  UiPaginatorLabels,
} from '@daniel-enes/shared-ui';

interface RecordItem {
  id: number;
  name: string;
}

const DATA: readonly RecordItem[] = [
  { id: 1, name: 'Ada Lovelace' },
  { id: 2, name: 'Grace Hopper' },
  { id: 3, name: 'Katherine Johnson' },
];

type ResultsState = 'idle' | 'loading' | 'results' | 'empty' | 'error';

const labels: UiPaginatorLabels = {
  ariaLabel: 'Search results pagination',
  pagination: {
    pageLabel: page => `Page ${page}`,
    firstPage: { ariaLabel: 'First page', text: 'First' },
    previousPage: { ariaLabel: 'Previous page', text: 'Previous' },
    nextPage: { ariaLabel: 'Next page', text: 'Next' },
    lastPage: { ariaLabel: 'Last page', text: 'Last' },
  },
  pageSize: { label: 'Results per page' },
  pageJump: { label: 'Go to page', confirm: 'Go' },
  summary: {
    format: (range: UiPaginationRange) =>
      `${range.start}–${range.end} of ${range.totalItems} results`,
    emptyText: 'No results.',
  },
};

@Component({
  standalone: true,
  imports: [
    FormInput,
    UiButton,
    UiFilterPanel,
    UiFilterPanelActions,
    UiPaginator,
    UiResultsRegion,
  ],
  template: `
    <form (submit)="search($event)" novalidate>
      <ui-filter-panel
        title="Search filters"
        [activeFilterCount]="activeFilterCount()"
        [activeFilterCountLabel]="activeFilterCountLabel()"
      >
        <ui-form-input
          [field]="filterForm.name"
          label="Name"
          type="search"
        />
        <ui-button
          uiFilterPanelActions
          type="submit"
          text="Search"
        />
        <ui-button
          uiFilterPanelActions
          type="button"
          variant="secondary"
          text="Clear"
          (clicked)="clearFilters()"
        />
      </ui-filter-panel>
    </form>

    <ui-results-region label="Search results" [busy]="busy()">
      @switch (state()) {
        @case ('idle') { <p>Submit the filters to search.</p> }
        @case ('loading') { <p role="status">Searching…</p> }
        @case ('error') { <p>{{ errorMessage() }}</p> }
        @case ('empty') { <p>No matching records.</p> }
        @case ('results') {
          <ul>
            @for (record of visibleRecords(); track record.id) {
              <li>{{ record.name }}</li>
            }
          </ul>
        }
      }
    </ui-results-region>

    @if (state() === 'results') {
      <ui-paginator
        [pageIndex]="pageIndex()"
        [pageSize]="pageSize()"
        [totalItems]="records().length"
        [labels]="labels"
        (pageIndexChange)="pageIndex.set($event)"
        (pageSizeChange)="pageSize.set($event)"
      />
    }
  `,
})
export class FilteredList {
  private readonly resultsRegion = viewChild(UiResultsRegion);
  private requestVersion = 0;

  readonly filters = signal({ name: '' });
  readonly filterForm = form(this.filters);
  readonly activeFilterCount = computed(
    () => Number(this.filters().name.trim() !== ''),
  );
  readonly activeFilterCountLabel = computed(() => {
    const count = this.activeFilterCount();
    return count === 0 ? '' : count === 1 ? '1 active filter' : `${count} active filters`;
  });

  readonly labels = labels;
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly records = signal<readonly RecordItem[]>([]);
  readonly state = signal<ResultsState>('idle');
  readonly errorMessage = signal('');
  readonly busy = computed(() => this.state() === 'loading');
  readonly visibleRecords = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.records().slice(start, start + this.pageSize());
  });

  async search(event: Event): Promise<void> {
    event.preventDefault();
    const version = ++this.requestVersion;
    const query = this.filters().name.trim().toLowerCase();
    this.pageIndex.set(0);
    this.records.set([]);
    this.errorMessage.set('');
    this.state.set('loading');

    try {
      const results = await this.queryRecords(query);
      if (version !== this.requestVersion) return;
      this.records.set(results);
      this.state.set(results.length ? 'results' : 'empty');
    } catch {
      if (version !== this.requestVersion) return;
      this.errorMessage.set('The search could not be completed.');
      this.state.set('error');
    } finally {
      if (version === this.requestVersion) {
        this.resultsRegion()?.focus();
      }
    }
  }

  clearFilters(): void {
    this.requestVersion++;
    this.filters.set({ name: '' });
    this.pageIndex.set(0);
    this.records.set([]);
    this.errorMessage.set('');
    this.state.set('idle');
  }

  private async queryRecords(query: string): Promise<readonly RecordItem[]> {
    // Replace this local query with the consumer application's data service.
    return DATA.filter(record => record.name.toLowerCase().includes(query));
  }
}
```

`UiResultsRegion` deliberately has no live-region announcement. Its `focus()`
is called after the final state has been applied, even when the response is
empty or an error. Do not call it for background refreshes. For remote
pagination, send the controlled page values to the consumer's service and pass
the server's filtered total; Shared-UI never fetches or slices remote data.
