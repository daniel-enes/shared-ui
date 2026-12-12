# Feedback and overlays

## UiAlert

`UiAlert` presents in-page operation feedback. The consumer controls `visible`,
message, variant, and dismissal. It is not a toast system and has no timer.
`message` and `dismissLabel` are required; `variant` defaults to `success`,
`visible` and `dismissible` default to `false`. The `dismissed` output does not
hide it; update `visible` in response.

Every variant uses `role="status"` and `aria-live="polite"`. Becoming visible
or changing content while visible also moves focus to the alert. Avoid frequent
automatic updates and duplicate announcements; a `danger` variant is not an
assertive `role="alert"`.

## UiModal

`UiModal` projects consumer-owned content into a dialog. `open` is a
controllable model; `closeLabel` is required. Provide a non-empty `title` or
`ariaLabel` before opening. It imports Bootstrap's Modal JavaScript module
directly; the consumer does not need a global Bootstrap JS bundle. The
component does not implement its own focus restoration to the opener.

The consumer owns modal content, form behavior, actions, and any specialized
focus restoration. Do not create another Bootstrap modal instance on the same
element.

## Confirmation service and host

Mount exactly one `UiConfirmDialogHost` in a persistent application shell or
root component. Inject `UiConfirmDialogService` and call `confirm(options)`;
the returned `Promise<boolean>` is `true` only for confirmation. Cancel,
close, Escape, backdrop dismissal, or an absent host resolve `false`. The
service is already provided; no extra provider is required. It queues requests.
The application performs the business action after checking the boolean.

## Tooltip and popover

`UiTooltip` is a non-interactive description; it does not receive focus and
does not replace an accessible name. Touch pointer events do not open it.
`UiPopover` is an interactive, non-modal dialog surface; it has no backdrop
and does not trap Tab. Use a native button or preserve equivalent keyboard
semantics. Both can take text or `TemplateRef`; strings are text, not HTML.

The consumer must include Angular CDK overlay structural CSS. Avoid relying on
either overlay as the only source of essential information. For API-specific
details, first inspect the installed type declarations.

See the [confirmation example](../examples/confirm-dialog.md).
