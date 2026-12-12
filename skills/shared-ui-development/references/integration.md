# Integration and common mistakes

## Package and styles

Install the package version compatible with the consumer's Angular version.
The current package declares Angular `^22.3.0` peers, Angular CDK
`^22.3.0`, Bootstrap `^5.3.9`, and RxJS `^7.4.0`; verify the installed
package metadata rather than assuming these ranges remain unchanged.

Import APIs from `@daniel-enes/shared-ui`. The application provides Bootstrap
CSS. Bootstrap Icons are not a Shared-UI dependency; load them only if the
application uses their classes. Tooltip and popover overlays require Angular
CDK overlay structural CSS. `UiModal` imports Bootstrap's Modal JavaScript
module directly; a global Bootstrap JS bundle is not required.

## Ownership boundaries

- The consumer owns domain data, validation rules, API requests, filtering,
  loading/error states, routes, permissions, localized text, and palette CSS.
- Shared-UI controls present state and interaction; do not assume they fetch
  data or perform business actions.
- Use Signals for consumer-owned reactive state when appropriate. For form
  state and validation, follow Angular Signal Forms rather than creating a
  duplicate state model alongside a `FieldTree`.
- Use `RouterLink` or `UiButtonLink` only when Router navigation is intended.
  `UiSidebarLink` decorates a consumer-provided anchor; it is not a router
  link.

## Accessibility checks

- Supply required labels, localized action text, and accessible names. An icon
  or tooltip alone is not a reliable name.
- Preserve native button, link, form, fieldset, and navigation semantics.
- Keep keyboard focus visible and avoid moving focus for automatic updates.
- `UiResultsRegion` has no live region or automatic focus; focus it after a
  user-requested query completes and the final state has rendered.
- `UiAlert` and `UiPaginationSummary` announce updates themselves. Do not add
  duplicate live announcements without checking actual assistive-technology
  behavior.
- Validate reflow, zoom, contrast, and focus in the consuming layout. A
  component's responsive styles are not proof of whole-page accessibility.

## When evidence is missing

Check the installed package's public declarations and version. If a desired
input, output, or behavior is absent, do not imitate it by relying on private
implementation details. Keep the needed logic in the consumer, request a
documented extension, or clearly report that the installed API does not
provide it.
