# shared-ui

Reusable Angular components, directives, services, and supporting types for application interfaces.

## Requirements and installation

The package supports Angular `^22.3.0` and declares peer dependencies on
`@angular/common`, `@angular/core`, `@angular/forms`, `@angular/platform-browser`,
`@angular/router`, Angular CDK `^22.3.0`, Bootstrap `^5.3.9`, and RxJS `^7.4.0`.
The Angular packages and RxJS are normally already present in an Angular
application; ensure their installed versions satisfy the peer ranges. CDK is
used by `UiTooltip` and `UiPopover`, Bootstrap provides the visual base and the
Modal JavaScript module used by `UiModal`, and RxJS supports overlay behavior.

```sh
npm install @daniel-enes/shared-ui
```

Install any missing peer dependencies:

```sh
npm install @angular/cdk@^22.3.0 bootstrap@^5.3.9
```

Bootstrap Icons are used by the library interface but are not declared as a
dependency or peer dependency. Install them separately:

```sh
npm install bootstrap-icons@^1.13.2
```

In the consuming application's `src/styles.scss`, add:

```scss
@import 'bootstrap/dist/css/bootstrap.min.css';
@import 'bootstrap-icons/font/bootstrap-icons.css';
```

Bootstrap CSS supplies the styles, grid, utilities, and visual classes used by
the components. Bootstrap Icons makes the interface's icon font available.
When using `UiTooltip` or `UiPopover`, also load Angular CDK's structural
overlay styles:

```scss
@import '@angular/cdk/overlay-prebuilt.css';
```

These styles position the CDK overlay container and panes; the library's
component styles only style the tooltip and popover surfaces.

Bootstrap JavaScript is unnecessary for components that use CSS or implement
their own behavior. `UiModal` imports Bootstrap's Modal JavaScript module
directly; a global Bootstrap JavaScript bundle is not required.

## Public component catalogue

All components are standalone and imported from the package root
(`@daniel-enes/shared-ui`).

- **Forms:** `FormInput`, `FormAlert`, `FormTextarea`, `FormSelect`, `FormNumber`,
  `FormDate`, `FormTime`, `FormDateTime`, `FormCheckbox`, `FormRadioGroup`,
  `FormSwitch`, `FormFieldGroup`, and `FormFile`.
- **Buttons and links:** `UiButton`, `UiButtonLink`.
- **Feedback:** `UiAlert`.
- **Overlays:** `UiModal`, `UiConfirmDialogHost`, `UiConfirmDialogService`,
  `UiTooltip`, and `UiPopover`.
- **Navigation:** `UiBreadcrumbs`, `UiSidebar`, `UiSidebarGroup`, `UiSidebarLink`,
  and sidebar projection directives.
- **Filters and results:** `UiFilterPanel`, `UiFilterPanelActions`,
  `UiResultsRegion`.
- **Pagination:** `UiPagination`, `UiPageSizeSelector`, `UiPaginationSummary`,
  `UiPageJump`, and `UiPaginator`.
- **Theme:** `provideTheme()`, `initializeTheme()`, and `ThemeService`.

The public entry point also exports the associated option, label, and configuration
types, plus `UI_VALIDATION_MESSAGES` and `ValidationMessageService`.

## Basic usage

Import the standalone components used by a consumer component. User-facing text
is supplied by the application:

```ts
import { UiButton } from '@daniel-enes/shared-ui';
```

```html
<ui-button text="Save changes" variant="primary" (clicked)="save()" />
```

`FormInput` integrates with Angular Signal Forms:

```ts
import { signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { FormInput } from '@daniel-enes/shared-ui';

readonly model = signal({ username: '' });
readonly userForm = form(this.model, path => required(path.username));
```

```html
<ui-form-input [field]="userForm.username" label="Username" />
```

The interactive Component Lab demonstrates the actual public components and
their APIs. Its hosted public URL is **pending**. In the workspace, run it with
`npm start -- component-lab` after building the library.

## Theme configuration

Register `provideTheme()` in the application providers and call
`initializeTheme()` before bootstrapping Angular. Use the same `ThemeConfig` for
both when customizing its storage key or document attribute:

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { initializeTheme, provideTheme } from '@daniel-enes/shared-ui';

const themeConfig = {
  storageKey: 'application-theme',
  documentAttribute: 'data-theme',
};

initializeTheme(themeConfig);
bootstrapApplication(App, {
  providers: [provideTheme(themeConfig)],
});
```

Theme preference resolution and persistence belong to the library; palettes and
visual identity belong to the consumer. Initialization runs after the
application JavaScript loads and does not guarantee applying the theme before
the browser's first paint.

## Accessibility and localization

Use the required accessible labels and provide localized text for component
inputs. Icons and tooltips do not replace accessible names. Keep focus visible,
preserve keyboard behavior, and provide adequate contrast when customizing
styles. These component behaviors are not a blanket WCAG certification.

`UiResultsRegion` does not add `aria-live` and does not move focus automatically.
Call `focus()` only after a user-requested search has completed and the final
results, empty, or error state has rendered. `UiAlert` and `UiPaginationSummary`
have their own focus or announcement behavior; avoid combining announcements
without verifying the output with target assistive technologies.

## Local development

From the repository root, install the locked dependencies and run the library
build and tests:

```sh
npm ci
npm run build -- shared-ui
npm run test -- shared-ui
```

Tests use Angular `TestBed` and Vitest. The Component Lab can be run with
`npm start -- component-lab`; application targets that import
`@daniel-enes/shared-ui` use
the built `dist/shared-ui` package.

## License

MIT. See the [LICENSE](https://github.com/daniel-enes/shared-ui/blob/main/LICENSE)
file in the source repository.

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
import { UiPaginator } from '@daniel-enes/shared-ui';
import type { UiPaginatorLabels } from '@daniel-enes/shared-ui';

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

## UiTooltip

`UiTooltip` is a standalone directive backed by Angular CDK Overlay. Consumers of the
library must install the compatible CDK peer dependency:

```bash
npm install @angular/cdk@^22.3.0
```

Import the directive where it is used. It works on native elements and on `UiButton`
and `UiButtonLink`:

```ts
import { UiButton, UiTooltip } from '@daniel-enes/shared-ui';

@Component({
  imports: [UiButton, UiTooltip],
  // ...
})
export class ActionsComponent {}
```

```html
<button
  type="button"
  aria-label="Remove record"
  uiTooltip="Remove this record"
  uiTooltipPosition="right"
>
  <i class="bi bi-trash" aria-hidden="true"></i>
</button>

<ui-button
  icon="bi bi-trash"
  ariaLabel="Remove record"
  uiTooltip="Remove this record"
  uiTooltipPosition="right"
/>
```

The public inputs are `uiTooltip` (`string | TemplateRef<unknown>`),
`uiTooltipPosition` (`top`, `bottom`, `left`, or `right`, default `top`),
`uiTooltipShowDelay` (default 300 ms), `uiTooltipHideDelay` (default 100 ms), and
`uiTooltipDisabled` (default `false`). The overlay tries the preferred placement first,
then falls back to the other sides and adjusts to the viewport. It opens on pointer
hover and keyboard focus, stays open while moving onto the panel, and closes on Escape.
Touch pointers do not trigger the tooltip or intercept the control's action.

Existing `aria-describedby` values are preserved and combined with the tooltip's unique
ID while it is open. `UiButton` and `UiButtonLink` forward `ariaDescribedBy` to their
native control; consumers do not need to access the generated ID. A configured tooltip
suppresses a duplicate native `title` attribute on that control. Do not rely on a
tooltip as the accessible name: icon-only buttons and links still need an appropriate
`aria-label`/`ariaLabel`.

Template content may use Angular markup, but must remain informational and non-
interactive. Do not include buttons, links, inputs, or any content that needs focus.
Tooltips use `role="tooltip"`, honor reduced-motion preferences, and are rendered in
the CDK overlay container so they are not clipped by ancestor overflow. The directive
guards browser-only behavior for server rendering and cleans up its overlay and event
resources when destroyed.

## UiPopover

`UiPopover` is a standalone directive using Angular CDK Overlay. Install
`@daniel-enes/shared-ui` and provide its compatible Angular, CDK, Bootstrap CSS,
and RxJS peer dependencies. CDK is already a peer dependency of this library,
not an additional dependency of Popover.

```bash
npm install @daniel-enes/shared-ui
npm install @angular/cdk@^22.3.0 bootstrap
```

Import `UiPopover` for native controls, and `UiButton` when using the library button:

```ts
import { Component, signal } from '@angular/core';
import { UiButton, UiPopover } from '@daniel-enes/shared-ui';

@Component({
  imports: [UiButton, UiPopover],
  templateUrl: './example.html',
})
export class ExampleComponent {
  readonly detailsOpen = signal(false);
}
```

```html
<button type="button" uiPopover="Additional information" uiPopoverPosition="right">
  Details
</button>

<ui-button
  icon="bi bi-info-circle"
  ariaLabel="More information about the deadline"
  [uiPopover]="details"
  [(uiPopoverOpen)]="detailsOpen"
/>

<ng-template #details>
  <p>The deadline starts when the period opens.</p>
  <a href="/help">Read the guide</a>
</ng-template>
```

Bootstrap Icons in this example are supplied by the consuming application. The
public inputs are `uiPopover` (`string | TemplateRef<unknown> | null`),
`uiPopoverPosition` (`top`, `bottom`, `left`, or `right`; default `top`),
`uiPopoverOpen` (two-way model; default `false`), and `uiPopoverDisabled`
(default `false`). Strings are rendered as text, not HTML. Templates may contain
interactive Angular content. Set the signal to open or close externally; changes
from the directive also update it.

The trigger must be an appropriately named native interactive element. `UiButton`
forwards the directive to its internal button; `UiButtonLink` is not supported as
a popover trigger. The directive manages IDs, `aria-haspopup`, `aria-expanded`,
and `aria-controls`. The non-modal dialog is named after its trigger, moves focus
into the panel when opened, and does not trap Tab. Escape closes and returns focus;
outside clicks do not steal focus from the destination. Programmatic closing
returns focus only when it was inside the panel.

The preferred position falls back to other sides and is constrained to the viewport.
The overlay is not clipped by ordinary overflow containers and repositions on
scroll. `cdkScrollable` can also be used to register scrolling containers with CDK.
When the trigger is inside a Bootstrap modal, the panel remains in that modal's
focus context. Theme colors use Bootstrap body variables and optional
`--ui-popover-background`, `--ui-popover-color`, and `--ui-popover-border` tokens.
Use document-level custom properties for overlays outside a modal.

Use `UiTooltip` for short, non-interactive descriptions revealed on hover or
keyboard focus. Use `UiPopover` for click-activated, persistent contextual content,
particularly when the content includes interactive elements. Neither replaces the
trigger's accessible name.

## UiBreadcrumbs

`UiBreadcrumbs` renders a hierarchical navigation trail. It supports Angular Router
destinations, conventional `href` links, and text-only items. The current page is
marked explicitly on a text item; its position in the list does not determine the
current state.

The public API is:

- `items: readonly BreadcrumbItem[]` (required).
- `separator: string` (default `/`).
- `ariaLabel: string` (required; provide a localized name for the navigation).

`BreadcrumbItem` is a discriminated union:

- `kind: 'router'` requires `label` and `routerLink`.
- `kind: 'href'` requires `label` and `href`.
- `kind: 'text'` requires `label` and optionally accepts `current: true`.

The union prevents combining a Router destination, conventional link, and text-only
item in the same object. Router destinations use the existing `RouterLinkTarget`
type, excluding `null` and `undefined` for breadcrumb links.

```ts
import { UiBreadcrumbs } from '@daniel-enes/shared-ui';
import type { BreadcrumbItem } from '@daniel-enes/shared-ui';

export class UserDetailsPage {
  readonly breadcrumbs: readonly BreadcrumbItem[] = [
    { kind: 'router', label: 'Home', routerLink: '/' },
    { kind: 'router', label: 'Administration', routerLink: '/admin' },
    { kind: 'href', label: 'Documentation', href: 'https://example.com' },
    { kind: 'text', label: 'Details', current: true },
  ];
}
```

```html
<ui-breadcrumbs
  [items]="breadcrumbs"
  ariaLabel="User details breadcrumb"
  separator="›"
/>
```

The component imports Angular's `RouterLink` for `kind: 'router'` items. Consumers
must provide the compatible `@angular/router` peer dependency (`^22.3.0`) and
configure Angular Router in the application. Items render in an ordered list; only a
text item explicitly marked `current: true` receives `aria-current="page"`. Separators
are decorative, and long labels and paths wrap without hiding levels.

## UiFilterPanel and UiResultsRegion

`UiFilterPanel` provides a centered, responsive presentation for projected filter
fields. It does not own a form, filter values, validation, search execution, or
requests. Wrap it in the consuming application's form so that application can use
its preferred form and state-management strategy.

Its public API is:

- `title: string` (required): visible name of the expand/collapse control.
- `expanded: ModelSignal<boolean>` (default `true`): two-way expanded state.
- `activeFilterCount?: number`: optional count supplied by the consumer. Missing,
  zero, negative, and non-finite values do not render an indicator.
- `activeFilterCountLabel: string` (default `''`): localized, already-formatted
  indicator text supplied by the consumer. It renders only when the count is
  positive and this label is non-empty; the library does not pluralize or translate.
- `maxWidth: string` (default `44rem`): CSS length used as the panel's maximum width.
  The panel remains fluid and does not exceed its available width.

The native toggle exposes `aria-expanded` and `aria-controls`; collapsed content is
hidden from the accessibility tree and keyboard navigation. The panel projects its
fields in a vertical stack. Apply the `uiFilterPanelActions` directive to each action
to place it in the optional, wrapping action row. The library does not insert search
or clear buttons:

```ts
import { Component, computed, signal } from '@angular/core';
import {
  FormInput,
  UiButton,
  UiFilterPanel,
  UiFilterPanelActions,
} from '@daniel-enes/shared-ui';

@Component({
  imports: [FormInput, UiButton, UiFilterPanel, UiFilterPanelActions],
  templateUrl: './records-page.html',
})
export class RecordsPage {
  readonly filtersExpanded = signal(true);
  readonly activeFilterCount = signal(0);
  readonly activeFilterCountLabel = computed(() => {
    const count = this.activeFilterCount();
    if (count === 0) return '';
    return count === 1 ? '1 filtro ativo' : `${count} filtros ativos`;
  });
  readonly maxWidth = signal('44rem');
}
```

```html
<form (submit)="search($event)" novalidate>
  <ui-filter-panel
    title="Filtros"
    [expanded]="filtersExpanded()"
    (expandedChange)="filtersExpanded.set($event)"
    [activeFilterCount]="activeFilterCount()"
    [activeFilterCountLabel]="activeFilterCountLabel()"
    [maxWidth]="maxWidth()"
  >
    <ui-form-input [field]="filters.name" label="Nome" />
    <ui-button uiFilterPanelActions type="submit" text="Pesquisar" />
    <button uiFilterPanelActions type="button" (click)="clearFilters()">
      Limpar
    </button>
  </ui-filter-panel>
</form>
```

`UiResultsRegion` is independent of the panel and of search/business state. It accepts
a required accessible `label`, a boolean `busy` input (default `false`), and projects
any result template, including loading, rows, empty, or error content. Its stable
`role="region"` root has `tabindex="-1"` and synchronized `aria-busy`. It does not
add `aria-live` and does not move focus automatically.

```ts
import { ViewChild, signal } from '@angular/core';
import { UiResultsRegion } from '@daniel-enes/shared-ui';

interface RecordItem {
  id: string;
  name: string;
}

export class RecordsPage {
  readonly busy = signal(false);
  readonly records = signal<readonly RecordItem[]>([]);
  readonly errorMessage = signal('');

  @ViewChild(UiResultsRegion) private resultsRegion!: UiResultsRegion;

  async search(event: Event): Promise<void> {
    event.preventDefault();
    this.busy.set(true);

    try {
      this.records.set(await this.loadRecords());
      this.errorMessage.set('');
    } catch {
      this.errorMessage.set('A pesquisa falhou.');
    } finally {
      this.busy.set(false);
      this.resultsRegion.focus();
    }
  }

  private async loadRecords(): Promise<readonly RecordItem[]> {
    return [];
  }
}
```

```html
<ui-results-region label="Resultados da pesquisa" [busy]="busy()">
  @if (busy()) {
    <p>Pesquisando...</p>
  } @else if (errorMessage()) {
    <p>{{ errorMessage() }}</p>
  } @else if (records().length === 0) {
    <p>Nenhum registro encontrado.</p>
  } @else {
    <!-- Render the consumer's table or list here. -->
  }
</ui-results-region>
```

Call `focus()` only after a user-requested search has completed and the final state
has been applied, including empty and error responses. The method schedules focus on
the region after Angular's next render; it does not infer completion from a click or
from the `busy` transition. Do not call it for background refreshes unless moving
focus is intended.

Choose one announcement strategy for each update. This region deliberately has no
live-region role: a focused region and a nested live announcement can duplicate
output. Take extra care when projecting `UiAlert`, which manages focus and uses
`role="status"`/`aria-live`, or `UiPaginationSummary`, which uses `aria-live`. These
components were not changed; avoid combining their announcements and focus behavior
without checking the result with the target screen readers.

## Internationalization convention

Public shared-ui components must not depend on a particular application translation
library. User-facing text—including visible labels, placeholders, tooltips, validation
messages, empty/loading states, counters, confirmation actions, and accessible names—
must come from consumer-provided inputs, required label/configuration objects, or
projected content when appropriate. For variable messages and plural forms, accept
consumer-provided formatted text or a formatter; do not encode another language's
pluralization rules in a component. Keep accessible names and announcements localized
by the consumer as well. Do not add a shared translation service or an i18n package
dependency.

Existing APIs already follow this pattern in `UiBreadcrumbs` (consumer-provided item
labels and `ariaLabel`), `UiTooltip` and `UiPopover` (consumer-provided string or
template content), `UiResultsRegion` (required `label`), and pagination labels and
formatters. `UiFilterPanel` now takes the already-localized
`activeFilterCountLabel`; its consumer decides singular and plural forms.

The same rule applies to the remaining text-bearing APIs:

- `UiAlert.dismissLabel` and all `UiSidebar` accessible control labels are required
  consumer-provided text. `UiModal` requires `closeLabel` and at least one non-empty
  accessible name: `title` or `ariaLabel`. Its `ariaLabel` has no language default
  and is only needed when the title is empty; opening without either name reports an
  error and does not show the modal.
- `UiConfirmDialogOptions` requires `title`, `message`, `confirmText`, and
  `cancelText`; the service does not provide confirmation copy.
- `FormAlert` requires a localized `title` and `instructions`. `FormFile` requires
  `clearLabel`; the selected file is shown by its consumer-provided filename.
- `FormSelect.placeholder`, field `pendingMessage`, and `returnToAlertLabel` are
  optional and have no language-specific defaults. The placeholder, pending status,
  or return link is omitted when its text is empty.
- `FormInput` and `FormTextarea` accept `formatCharacterCount(current, maximum)`.
  The counter is omitted unless a formatter is provided, so the consumer controls
  both wording and pluralization.
- `UiButton.loadingMessage` is optional. While loading, the spinner and `aria-busy`
  remain; a status announcement is rendered only when localized text is provided.

Validation messages are supplied by the consumer through `UI_VALIDATION_MESSAGES`
or a component's `messages` input. The library intentionally has no language
fallback. Configure a message for each validation kind that can be shown, and a
localized `fallback` for other kinds:

```ts
import { UI_VALIDATION_MESSAGES } from '@daniel-enes/shared-ui';
import type { ValidationMessageConfig } from '@daniel-enes/shared-ui';

const validationMessages: ValidationMessageConfig = {
  defaults: {
    required: 'This field is required.',
    email: 'Enter a valid email address.',
  },
  fallback: 'The value is invalid.',
};

providers: [
  { provide: UI_VALIDATION_MESSAGES, useValue: validationMessages },
];
```

If no local or global message matches a displayed validation error, the message
service throws an explicit configuration error instead of presenting text in an
implicit language. Component Lab configures Portuguese messages explicitly as a
consumer would.

When adding a public component, keep all visible and accessible text configurable
or projected, keep required accessible names non-optional, and avoid embedding
pluralization rules. Do not add a shared translation service or an i18n package
dependency.

## Future accessibility audit

Pending follow-up: audit existing controls, especially `UiButton`, for accessible names on icon-only controls, whether a visual tooltip is needed, separation of accessible names from supplementary information, and consistency across buttons, links, and other icon-only controls. This is a future task; this documentation does not claim those APIs already exist.
