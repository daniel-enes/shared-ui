# Navigation

Shared-UI provides presentation primitives; Angular Router and the consumer
application own route definitions, guards, permissions, and navigation policy.
Import components and directives from `@daniel-enes/shared-ui`, and Angular
Router directives from `@angular/router`.

## Breadcrumbs

`UiBreadcrumbs` receives a required `items` array and `ariaLabel`; its
`separator` defaults to `/`. `BreadcrumbItem` is a discriminated union:

- `kind: 'router'` with a concrete `routerLink` destination.
- `kind: 'href'` with a regular URL.
- `kind: 'text'`, optionally `current: true`.

The component renders an ordered list inside a named navigation region. It does
not read route state or automatically mark the last item current. Use a
`text` item with `current: true` when the current page should not be a link.

## Sidebar

`UiSidebar` projects consumer-provided header, navigation, and footer content.
The public slot directives are `UiSidebarHeader`, `UiSidebarNavigation`, and
`UiSidebarFooter`. Supply accessible names for both the sidebar and the
projected `<nav>`.

Important inputs/models:

- Required: `ariaLabel`, `collapseLabel`, `expandLabel`, `closeLabel`.
- `collapsed` / `collapsedChange`: desktop state, default `false`.
- `mobileOpen` / `mobileOpenChange`: mobile drawer state, default `false`.
- `expandedWidth` / `collapsedWidth`: default `16rem` / `4.5rem`.
- `mobileBreakpoint`: default `992`.
- `showCollapseToggle`: default `true`.

The component does not create the application's mobile-open trigger. Provide a
button and update `mobileOpen` yourself.

`UiSidebarLink` is an attribute directive for a consumer-owned native anchor;
it only applies presentation and does not create a link or perform routing.
Use `RouterLink`, `RouterLinkActive`, and `ariaCurrentWhenActive` from Angular
Router as needed. Wrap visible link text in `.ui-sidebar-link-label` to
preserve a readable accessible name when the sidebar is collapsed.

`UiSidebarGroup` provides a disclosure button and projected submenu.
`label` is required; `expanded` / `expandedChange` is a controlled model
starting `false`; `disabled` defaults `false`. Its optional icon slot is the
`UiSidebarGroupIcon` directive. The group does not disable projected links.

See the [Sidebar and Router example](../examples/sidebar-router.md).
