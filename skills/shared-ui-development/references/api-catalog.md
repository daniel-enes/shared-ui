# Public API catalog

This catalog reflects the current `@daniel-enes/shared-ui` public surface. In a
consumer project, the installed package's `.d.ts` declarations are authoritative
for that installed version. In the library repository, verify exports in
`projects/shared-ui/src/public-api.ts`. Do not infer public status from a file
existing under `src/lib`.

All library components are standalone and should be imported from the package
root. Associated option, label, and configuration types are also exported there.

## Forms and validation

- Controls and structure: `FormInput`, `FormTextarea`, `FormSelect`,
  `FormNumber`, `FormDate`, `FormTime`, `FormDateTime`, `FormCheckbox`,
  `FormRadioGroup`, `FormSwitch`, `FormFile`, `FormFieldGroup`.
- Error summary and form coordination: `FormAlert`, `FormContextDirective`.
- Field option/types: `FormInputType`, `FormSwitchLabelPosition`,
  `FormSelectOption`, `FormRadioGroupOption`.
- Validation messages: `ValidationMessageConfig`, `ValidationMessageMap`,
  `ValidationMessageValue`, `ValidationMessageService`,
  `UI_VALIDATION_MESSAGES`.

Angular Signal Forms APIs such as `form`, `FieldTree`, `submit`, and `FormRoot`
come from `@angular/forms/signals`; they are not exports of Shared-UI.

## Filters, results, and pagination

- `UiFilterPanel`, `UiFilterPanelActions`, `UiResultsRegion`.
- `UiPaginator`, `UiPagination`, `UiPageSizeSelector`, `UiPaginationSummary`,
  `UiPageJump`.
- Pagination types: `UiPageJumpLabels`, `UiPageSizeSelectorLabels`,
  `UiPaginationAction`, `UiPaginationActionLabel`,
  `UiPaginationControlPresentation`, `UiPaginationControlTemplates`,
  `UiPaginationLabels`, `UiPaginationRange`,
  `UiPaginationSummaryFormatter`, `UiPaginationSummaryLabels`,
  `UiPaginatorLabels`.

## Buttons, navigation, and feedback

- Buttons and links: `UiButton`, `UiButtonLink`, `UiButtonSize`,
  `UiButtonVariant`, `RouterLinkTarget`.
- Breadcrumbs and Sidebar: `UiBreadcrumbs`, `BreadcrumbItem`, `UiSidebar`,
  `UiSidebarGroup`, `UiSidebarLink`, `UiSidebarHeader`,
  `UiSidebarNavigation`, `UiSidebarFooter`, `UiSidebarGroupIcon`.
- Feedback: `UiAlert`, `UiAlertVariant`.

## Overlays, tooltips, and popovers

- Modal: `UiModal`, `UiModalBackdrop`, `UiModalFullscreen`, `UiModalSize`.
- Confirmations: `UiConfirmDialogHost`, `UiConfirmDialogService`,
  `UiConfirmDialogData`, `UiConfirmDialogOptions`.
- Tooltip: `UiTooltip`, `UiTooltipContent`, `UiTooltipPosition`.
- Popover: `UiPopover`, `UiPopoverContent`, `UiPopoverPosition`.

## Theme

- `provideTheme`, `ThemeConfig`, `ThemeService`, `EffectiveTheme`,
  `ThemePreference`, `initializeTheme`.

## Not part of the library API

- `FormRoot` is Angular's optional Signal Forms integration directive.
- `RouterLink`, `RouterLinkActive`, `RouterOutlet`, and `provideRouter` belong
  to Angular Router.
- `UiOverlayLayer`, internal helpers, and direct imports from `src/lib` are not
  consumer APIs.
- The library does not own consumer routes, API calls, list data, filter state,
  form schemas, or domain-specific actions.

For detailed contracts and integration behavior, use the relevant domain guide:
[forms](forms.md), [validation](validation.md),
[navigation](navigation.md), [lists](lists.md),
[buttons and links](buttons-links.md),
[feedback and overlays](feedback-overlays.md), and [themes](themes.md).
