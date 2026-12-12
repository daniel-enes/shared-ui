# Filters, results, and pagination

These components provide presentation and interaction controls. The consumer
owns filter values, validation, search execution, HTTP requests, result data,
loading/error state, and page state.

## Filter panel

`UiFilterPanel` vertically presents projected filter fields inside an
expandable panel. Its `title` input is required; `expanded` is a model defaulting
to `true`; `activeFilterCount` is optional; `activeFilterCountLabel` defaults
to `''`; and `maxWidth` defaults to `44rem`. The count indicator requires a
positive finite count and a non-empty, already localized label.

The native disclosure exposes `aria-expanded` and `aria-controls`. The panel
does not own a form or add search/clear actions. Apply `UiFilterPanelActions`
to projected controls that should appear in its optional wrapping actions row.
The consumer chooses whether to use Shared-UI fields, native inputs, Signal
Forms, or another form strategy.

## Results region and focus

`UiResultsRegion` requires an accessible `label`; `busy` defaults to `false`.
It provides a stable `role="region"` root with `tabindex="-1"` and
`aria-busy`, then projects any result state: loading, records, empty, or error.
It adds no `aria-live` and does not move focus automatically.

After a user-requested query has completed and the final state has rendered,
call `focus()`, including for empty and error responses. Do not focus it just
because the submit button was clicked, and do not move focus for automatic
background refreshes. The method schedules focus after Angular's next render.
Avoid combining it with nested live regions that announce the same update.

## Pagination

`UiPaginator` is controlled by its consumer. It requires localized `labels`;
`pageIndex` defaults to `0` (zero-based), `pageSize` to `10`, `totalItems` to
`0`, `pageSizeOptions` to `[10, 25, 50]`, and `maxVisiblePages` to `7` (capped
at 15). `showSummary` and `showPageSizeSelector` default to `true`;
`showPageJump`, `disabled`, `loading`, and `compact` default to `false`.

Handle `pageIndexChange` and `pageSizeChange`, then provide updated inputs.
Changing page size emits `pageSizeChange` and then `pageIndexChange(0)`.
The consumer must update both. The page number displayed to users starts at
one, while API indexes start at zero. `UiPaginationSummary` can be used
independently; it requires `formatSummary` and `emptyText`.

The library does not fetch, filter, or slice records. For local data, slice the
consumer's filtered collection; for remote data, pass the filtered server
total and requested page items. Reset the index when a new filter query starts,
and protect against stale async responses if requests can finish out of order.

See the [filtered-list example](../examples/filtered-list.md) for a complete
composition.
