# Buttons and links

Use `UiButton` for actions and `UiButtonLink` for navigation through Angular
Router. Both render native controls, use Bootstrap classes, and accept text or
an icon. They do not project arbitrary button content.

## UiButton

`UiButton` has no required inputs. Its `clicked` output emits `void` only when
activated while not disabled or loading. Use `(clicked)`, not `(click)`, as
the component's public output. `type` defaults to `'button'`; set
`type="submit"` explicitly inside a form. `disabled` and `loading` default to
`false`; loading also disables the button.

`variant` defaults to `'primary'` and accepts `primary`, `secondary`,
`success`, `danger`, `warning`, `info`, `light`, `dark`, and corresponding
`outline-*` variants. `size` accepts only `'sm'` or `'lg'`; its default is
`undefined`, which leaves Bootstrap's default size. There is no `'md'` value.

Icon-only buttons need `ariaLabel`. Loading announcements require a non-empty
`loadingMessage`; an empty message does not announce a status.

## UiButtonLink

`UiButtonLink` requires `routerLink`. It renders an anchor with Angular
`RouterLink`; it is not an `href` component for external URLs and has no
`disabled`, `loading`, or popover inputs. The consumer configures routes and
provides a concrete destination.

`target` and `rel` default to empty strings; an empty target is passed as
`undefined`, so the component does not explicitly choose `_self` or `_blank`.
Set both deliberately when needed. `clicked` reports activation, not successful
navigation.

`RouterLinkTarget` accepts a string, readonly command array, `UrlTree`, `null`,
or `undefined`, but the `routerLink` input itself is required. Use a meaningful
visible label or `ariaLabel`. Tooltips do not replace accessible names.

The application supplies Bootstrap CSS and, if used, Bootstrap Icons. See the
[buttons and Router links example](../examples/buttons-links.md).
