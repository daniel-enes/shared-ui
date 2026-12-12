---
name: shared-ui-development
description: Build Angular 22 consumer applications with the public @daniel-enes/shared-ui API. Use when integrating its forms, filters, lists, navigation, buttons, overlays, feedback, pagination, or theme services.
---

# Shared UI development

Use this skill when a task involves consuming `@daniel-enes/shared-ui` in an
Angular application, or when changing the library itself.

## Operating procedure

1. Establish whether the task is in a consumer application or in the library.
   Keep application data, validation rules, routes, HTTP requests, and business
   decisions in the consumer.
2. Read [the API catalog](references/api-catalog.md), then open the relevant
   domain reference and example listed there. The skill is self-contained; do
   not expect the consumer repository to contain the Shared-UI source,
   Component Lab, or its documentation.
3. Before coding, inspect the installed package version and its public
   TypeScript declarations. Import library symbols from
   `@daniel-enes/shared-ui`, never from an internal package path. If working in
   the library repository, use `projects/shared-ui/src/public-api.ts` as the
   export boundary and inspect implementation, tests, and Component Lab
   examples for evidence.
4. Prefer an existing component and its composition pattern over a new
   consumer-side lookalike. Follow Angular 22 standalone, Signals, and Signal
   Forms patterns where applicable.
5. Preserve native semantics, accessible names, keyboard behavior, visible
   focus, and Router ownership. Do not invent inputs, outputs, methods,
   providers, defaults, or behavior.
6. If the required capability is not in the public API, keep the behavior in
   the consumer or explain the gap. If the installed declarations and these
   references do not provide enough evidence, state what remains unverified
   and ask for the relevant version or source rather than guessing.

## Choose a reference

- [API catalog and package boundary](references/api-catalog.md)
- [Forms and Signal Forms](references/forms.md)
- [Validation messages](references/validation.md)
- [Navigation and Angular Router](references/navigation.md)
- [Filters, results, and pagination](references/lists.md)
- [Buttons and links](references/buttons-links.md)
- [Feedback, overlays, tooltips, and popovers](references/feedback-overlays.md)
- [Theme management](references/themes.md)
- [Integration and common mistakes](references/integration.md)

## Integration examples

- [Form errors and focus coordination](examples/forms-with-error-summary.md)
- [FormRoot submission](examples/form-root-submission.md)
- [Validation message configuration](examples/validation-messages.md)
- [Filtered and paginated results](examples/filtered-list.md)
- [Buttons and Router links](examples/buttons-links.md)
- [Sidebar with Angular Router](examples/sidebar-router.md)
- [Confirmation dialog](examples/confirm-dialog.md)
- [Theme configuration and service](examples/theme-setup.md)
