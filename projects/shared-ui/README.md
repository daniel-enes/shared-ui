# SharedUi

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the library, run:

```bash
ng build shared-ui
```

This command will compile your project, and the build artifacts will be placed in the `dist/` directory.

### Publishing the Library

Once the project is built, you can publish your library by following these steps:

1. Navigate to the `dist` directory:

   ```bash
   cd dist/shared-ui
   ```

2. Run the `npm publish` command to publish your library to the npm registry:
   ```bash
   npm publish
   ```

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

## UiPagination

The pagination feature provides five standalone components:

- `UiPagination` renders page navigation and numbered buttons.
- `UiPageSizeSelector` renders a controlled page-size selector.
- `UiPaginationSummary` formats the current record interval.
- `UiPageJump` validates and submits a direct page number.
- `UiPaginator` composes those controls without owning their state.

All page indexes in the API are zero-based; visual page numbers start at 1. The consuming application owns `pageIndex`, `pageSize`, totals, and data. `UiPagination` never fetches or slices records. Its `maxVisiblePages` input defaults to 7, includes the first and last pages when possible, and is capped at 15 to keep rendering bounded. Ellipses do not count toward the limit.

### Composed usage

The composed component requires consumer-supplied labels so library UI does not impose a language. Page-size options have a default `[10, 25, 50]`; pass a different array when appropriate.

```ts
import { signal } from '@angular/core';
import { UiPaginator } from 'shared-ui';
import type { UiPaginatorLabels } from 'shared-ui';

export class RecordsPage {
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly totalItems = signal(237);
  readonly pageSizeOptions = [10, 25, 50];
  readonly labels: UiPaginatorLabels = {
    ariaLabel: 'Records pagination',
    pagination: {
      pageLabel: page => `Page ${page}`,
      firstPage: { ariaLabel: 'First page', text: 'First', tooltip: 'Go to first page' },
      previousPage: { ariaLabel: 'Previous page', text: 'Previous' },
      nextPage: { ariaLabel: 'Next page', text: 'Next' },
      lastPage: { ariaLabel: 'Last page', text: 'Last' },
    },
    pageSize: { label: 'Rows per page' },
    pageJump: { label: 'Go to page', confirm: 'Go' },
    summary: {
      format: ({ start, end, totalItems }) =>
        `${start}–${end} of ${totalItems} records`,
      emptyText: 'No records',
    },
  };

  onPageIndexChange(pageIndex: number): void {
    this.pageIndex.set(pageIndex);
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
  }
}
```

```html
<ui-paginator
  [pageIndex]="pageIndex()"
  [pageSize]="pageSize()"
  [totalItems]="totalItems()"
  [pageSizeOptions]="pageSizeOptions"
  [labels]="labels"
  [maxVisiblePages]="7"
  [showPageJump]="true"
  (pageIndexChange)="onPageIndexChange($event)"
  (pageSizeChange)="onPageSizeChange($event)"
/>
```

The page-size selector emits `pageSizeChange` followed by `pageIndexChange(0)` when its value changes. The consumer should update both controlled inputs. `UiPaginator` defaults the selector and summary to visible, direct page jump to hidden, and accepts `disabled` or `loading` to block interactive controls. Its `compact` input tightens layout without removing navigation.

### Individual controls and customization

Each component may be imported and used alone. `UiPagination` requires a navigation `ariaLabel` and `UiPaginationLabels`; every action label has its own `ariaLabel` and visible `text`, with optional `tooltip`. `UiPaginatorLabels` carries the navigation `ariaLabel` alongside the labels for all composed controls. The `controlPresentation` input selects `text`, `icon`, or `custom`. Icon controls use inline decorative SVGs; custom controls receive a `UiPaginationControlTemplates` map of Angular `TemplateRef`s keyed by `firstPage`, `previousPage`, `nextPage`, and `lastPage`. Missing custom templates fall back to the configured text. Tooltips temporarily use the native `title` attribute; they are independent of, and never replace, accessible names. This leaves room for future integration with a library tooltip component.

`UiPageSizeSelector` accepts controlled `pageSize`, `pageSizeOptions`, a required accessible label, optional `optionLabel` formatter, `visible`, and `disabled`. Its default options are `[10, 25, 50]`. It omits an “all records” option because that value has no consistent finite page-size meaning, especially for remote data.

`UiPaginationSummary` receives `pageIndex`, `pageSize`, `totalItems`, a required `formatSummary` function, and `emptyText`. The formatter receives a `UiPaginationRange` containing the current page, start/end indexes, and total; applications can construct language-specific sentence structures rather than replace fixed words. The empty text is used when the total is zero.

`UiPageJump` receives the controlled pagination values and required `label` and `confirm` texts. Its numeric input is restricted to the valid one-based page range and emits a zero-based index only for a valid, different page. Native form submission supports Enter.

### Local and remote data

For local pagination, keep the complete filtered collection in the consuming application and derive the visible rows:

```ts
readonly records = signal<readonly string[]>([]);
readonly visibleRecords = computed(() => {
  const start = this.pageIndex() * this.pageSize();
  return this.records().slice(start, start + this.pageSize());
});
```

For remote pagination, handle the emitted page index in the application's own data-access layer, then supply the returned page index, page size, and overall total back to the paginator. The library does not prescribe a request format or backend integration. While loading, pass `[loading]="true"` to prevent duplicate navigation.

## Future accessibility audit

Pending follow-up: audit existing controls, especially `UiButton`, for accessible names on icon-only controls, whether a visual tooltip is needed, separation of accessible names from supplementary information, and consistency across buttons, links, and other icon-only controls. This is a future task; this documentation does not claim those APIs already exist.
