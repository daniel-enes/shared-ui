/*
 * Public API Surface of @daniel-enes/shared-ui
 */

export * from './lib/forms/models/validation-message.model';

export * from './lib/forms/tokens/validation-message.token';

export * from './lib/forms/services/validation-message.service';

export { FormInput } from './lib/components/form/form-input/form-input';
export type { FormInputType } from './lib/components/form/form-input/form-input';

export { FormAlert } from './lib/components/form/form-alert/form-alert';

export { FormContextDirective } from './lib/forms/directives/form-context.directive';

export { FormTextarea } from './lib/components/form/form-textarea/form-textarea';

export { FormSelect } from './lib/components/form/form-select/form-select';
export * from './lib/components/form/form-select/form-select-option.model';

export { FormNumber } from './lib/components/form/form-number/form-number';

export { FormDate } from './lib/components/form/form-date/form-date';

export { FormTime } from './lib/components/form/form-time/form-time';

export { FormDateTime } from './lib/components/form/form-date-time/form-date-time';

export { FormCheckbox } from './lib/components/form/form-checkbox/form-checkbox';

export { FormRadioGroup } from './lib/components/form/form-radio-group/form-radio-group';
export * from './lib/components/form/form-radio-group/form-radio-group-option';

export { FormSwitch} from './lib/components/form/form-switch/form-switch';
export type { FormSwitchLabelPosition } from './lib/components/form/form-switch/form-switch';

export { FormFieldGroup} from './lib/components/form/form-field-group/form-field-group';

export { FormFile } from './lib/components/form/form-file/form-file';

export { UiFilterPanel } from './lib/components/filter-panel/filter-panel';
export { UiFilterPanelActions } from './lib/components/filter-panel/filter-panel-actions.directive';
export { UiResultsRegion } from './lib/components/results-region/results-region';

export { UiButton } from './lib/components/button/button/button';
export type { UiButtonSize, UiButtonVariant } from './lib/components/button/button-variant.model';

export { UiButtonLink } from './lib/components/button/button-link/button-link';
export type { RouterLinkTarget } from './lib/components/button/button-link/button-link';

export { UiBreadcrumbs } from './lib/components/breadcrumbs/breadcrumbs';
export type { BreadcrumbItem } from './lib/components/breadcrumbs/breadcrumb-item.model';

export { UiAlert } from './lib/components/alert/alert/alert';
export type { UiAlertVariant } from './lib/components/alert/alert/alert-variant.model';

export { UiModal } from './lib/components/modal/modal';
export type {
  UiModalBackdrop,
  UiModalFullscreen,
  UiModalSize,
} from './lib/components/modal/modal-options.model';

export { UiConfirmDialogHost } from './lib/components/confirm-dialog/confirm-dialog-host';
export { UiConfirmDialogService } from './lib/components/confirm-dialog/confirm-dialog.service';
export type {
  UiConfirmDialogData,
  UiConfirmDialogOptions,
} from './lib/components/confirm-dialog/confirm-dialog.service';

export { UiSidebar } from './lib/components/sidebar/sidebar';
export { UiSidebarGroup } from './lib/components/sidebar/sidebar-group';
export { UiSidebarLink } from './lib/components/sidebar/sidebar-link.directive';
export {
  UiSidebarFooter,
  UiSidebarHeader,
  UiSidebarNavigation,
} from './lib/components/sidebar/sidebar-projection.directive';
export { UiSidebarGroupIcon } from './lib/components/sidebar/sidebar-group-icon.directive';

export { UiTooltip } from './lib/components/tooltip/tooltip.directive';
export type {
  UiTooltipContent,
  UiTooltipPosition,
} from './lib/components/tooltip/tooltip.model';

export { UiPopover } from './lib/components/popover/popover.directive';
export type {
  UiPopoverContent,
  UiPopoverPosition,
} from './lib/components/popover/popover.model';

export { UiPagination } from './lib/components/pagination/pagination';
export { UiPageSizeSelector } from './lib/components/pagination/page-size-selector';
export { UiPaginationSummary } from './lib/components/pagination/pagination-summary';
export { UiPageJump } from './lib/components/pagination/page-jump';
export { UiPaginator } from './lib/components/pagination/paginator';
export type {
  UiPageJumpLabels,
  UiPageSizeSelectorLabels,
  UiPaginationAction,
  UiPaginationActionLabel,
  UiPaginationControlPresentation,
  UiPaginationControlTemplates,
  UiPaginationLabels,
  UiPaginationRange,
  UiPaginationSummaryFormatter,
  UiPaginationSummaryLabels,
  UiPaginatorLabels,
} from './lib/components/pagination/pagination.model';

export { provideTheme } from './lib/theme/theme.config';
export type { ThemeConfig } from './lib/theme/theme.config';
export { ThemeService } from './lib/theme/theme.service';
export type { EffectiveTheme, ThemePreference } from './lib/theme/theme.types';
export { initializeTheme } from './lib/theme/theme-initializer';