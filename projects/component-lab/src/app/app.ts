import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ThemeService, UiConfirmDialogHost } from '@daniel-enes/shared-ui';
import type { ThemePreference } from '@daniel-enes/shared-ui';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, UiConfirmDialogHost],
  selector: 'app-root',
  host: {
    '[attr.data-bs-theme]': 'effectiveTheme()',
  },
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  private readonly themeService = inject(ThemeService);

  readonly selectedTheme = this.themeService.selectedTheme;
  readonly effectiveTheme = this.themeService.effectiveTheme;

  protected readonly themeModes: ReadonlyArray<{
    value: ThemePreference;
    label: string;
  }> = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System' },
  ];

  protected readonly categories = [
    {
      label: 'Buttons',
      demos: [
        { label: 'UiButton', path: '/buttons/ui-button' },
        { label: 'UiButtonLink', path: '/buttons/ui-button-link' },
      ],
    },
    {
      label: 'Overlays',
      demos: [
        { label: 'UiModal', path: '/overlays/ui-modal' },
        { label: 'UiTooltip', path: '/overlays/ui-tooltip' },
        { label: 'UiPopover', path: '/overlays/ui-popover' },
        { label: 'UiConfirmDialog', path: '/overlays/ui-confirm-dialog' },
      ],
    },
    {
      label: 'Navigation',
      demos: [
        { label: 'UiBreadcrumbs', path: '/navigation/ui-breadcrumbs' },
        { label: 'UiPagination', path: '/navigation/ui-pagination' },
        { label: 'UiSidebar', path: '/navigation/ui-sidebar' },
        {
          label: 'UiSidebar + Angular Router',
          path: '/navigation/ui-sidebar-router',
        },
      ],
    },
    {
      label: 'Data & Lists',
      demos: [
        { label: 'UiFilterPanel', path: '/data/ui-filter-panel' },
        {
          label: 'Filtros, resultados e paginação',
          path: '/data/filtered-list',
        },
      ],
    },
    {
      label: 'Feedback',
      demos: [
        { label: 'UiAlert', path: '/feedback/ui-alert' },
        { label: 'FormAlert', path: '/feedback/form-alert' },
      ],
    },
    {
      label: 'Form Fields',
      demos: [
        { label: 'FormInput', path: '/form-fields/form-input' },
        { label: 'FormTextarea', path: '/form-fields/form-textarea' },
        { label: 'FormSelect', path: '/form-fields/form-select' },
        { label: 'FormNumber', path: '/form-fields/form-number' },
        { label: 'FormDate', path: '/form-fields/form-date' },
        { label: 'FormTime', path: '/form-fields/form-time' },
        { label: 'FormDateTime', path: '/form-fields/form-date-time' },
        { label: 'FormRadioGroup', path: '/form-fields/form-radio-group' },
        { label: 'FormFile', path: '/form-fields/form-file' },
        { label: 'FormSwitch', path: '/form-fields/form-switch' },
        { label: 'FormCheckbox', path: '/form-fields/form-checkbox' },
      ],
    },
    {
      label: 'Form Groups',
      demos: [
        { label: 'FormFieldGroup', path: '/form-groups/form-field-group' },
        { label: 'Registration Form', path: '/form-groups/registration' },
        { label: 'Multiple Forms', path: '/form-groups/multiple-forms' },
      ],
    },
  ];

  protected setTheme(theme: ThemePreference): void {
    this.themeService.setTheme(theme);
  }
}
