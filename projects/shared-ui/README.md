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

`UiPagination` provides accessible navigation controls for both local and remote pagination. It does not retrieve or slice data: the consuming application owns the page state and data loading.

The `pageIndex` input and `pageIndexChange` output use zero-based indexes; the displayed page numbers start at 1. `pageSize`, `totalItems`, and optional `pageSizeOptions` configure the page range and optional selector. The component computes the page count, visible page buttons, and displayed record range. When a different page size is selected, it emits `pageSizeChange` and then requests `pageIndexChange` with `0`; the consumer should update both controlled inputs.

```ts
import { signal } from '@angular/core';
import { UiPagination } from 'shared-ui';

export class RecordsPage {
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly totalItems = 125;

  onPageIndexChange(pageIndex: number): void {
    this.pageIndex.set(pageIndex);
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize.set(pageSize);
  }
}
```

```html
<ui-pagination
  [pageIndex]="pageIndex()"
  [pageSize]="pageSize()"
  [totalItems]="totalItems"
  [pageSizeOptions]="[10, 25, 50]"
  (pageIndexChange)="onPageIndexChange($event)"
  (pageSizeChange)="onPageSizeChange($event)"
/>
```

For local pagination, keep the full filtered collection in the application and slice it using `pageIndex * pageSize` and `pageSize`. For remote pagination, handle the emitted page and size changes in the application to request the relevant records, then pass the returned page's index, size, and overall record count back to the component. The component has no HTTP or backend contract.

For example, a local consumer can derive the visible rows from its complete collection:

```ts
import { computed, signal } from '@angular/core';

export class LocalRecordsPage {
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly records = signal<readonly string[]>([]);
  readonly visibleRecords = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.records().slice(start, start + this.pageSize());
  });
}
```

A remote consumer can use its own data-access method when the controlled page changes; the method and request format belong to that application:

```ts
onPageIndexChange(pageIndex: number): void {
  this.pageIndex.set(pageIndex);
  this.loadPage(pageIndex, this.pageSize());
}

onPageSizeChange(pageSize: number): void {
  this.pageSize.set(pageSize);
  // UiPagination also emits pageIndexChange(0), which triggers the page load.
}
```

The optional `labels` input accepts a partial `UiPaginationLabels` object to localize navigation buttons, the page number's accessible name, the page-size selector, and both populated and empty summaries. The page label template supports `{page}`; the range summary supports `{start}`, `{end}`, and `{total}`. `ariaLabel` names the navigation landmark. Invalid page bounds and page sizes are normalized for rendering, and the page-number control remains bounded when the result contains many pages.
