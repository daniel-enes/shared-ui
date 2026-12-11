import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Component Lab',
    loadComponent: () => import('./pages/home/home-page').then(m => m.HomePage),
  },
  {
    path: 'buttons',
    pathMatch: 'full',
    redirectTo: '/buttons/ui-button',
  },
  {
    path: 'overlays',
    pathMatch: 'full',
    redirectTo: '/overlays/ui-modal',
  },
  {
    path: 'navigation',
    pathMatch: 'full',
    redirectTo: '/navigation/ui-sidebar',
  },
  {
    path: 'data',
    pathMatch: 'full',
    redirectTo: '/data/ui-filter-panel',
  },
  {
    path: 'feedback',
    pathMatch: 'full',
    redirectTo: '/feedback/ui-alert',
  },
  {
    path: 'form-fields',
    pathMatch: 'full',
    redirectTo: '/form-fields/form-input',
  },
  {
    path: 'form-groups',
    pathMatch: 'full',
    redirectTo: '/form-groups/registration',
  },
  {
    path: 'buttons/ui-button',
    title: 'UiButton | Component Lab',
    loadComponent: () => import('./pages/buttons/ui-button-page').then(m => m.UiButtonPage),
  },
  {
    path: 'buttons/ui-button-link',
    title: 'UiButtonLink | Component Lab',
    loadComponent: () =>
      import('./pages/buttons/ui-button-link-page').then(m => m.UiButtonLinkPage),
  },
  {
    path: 'overlays/ui-modal',
    title: 'UiModal | Component Lab',
    loadComponent: () => import('./pages/overlays/ui-modal-page').then(m => m.UiModalPage),
  },
  {
    path: 'overlays/ui-tooltip',
    title: 'UiTooltip | Component Lab',
    loadComponent: () =>
      import('./pages/overlays/ui-tooltip-page').then(m => m.UiTooltipPage),
  },
  {
    path: 'overlays/ui-popover',
    title: 'UiPopover | Component Lab',
    loadComponent: () =>
      import('./pages/overlays/ui-popover-page').then(m => m.UiPopoverPage),
  },
  {
    path: 'overlays/ui-confirm-dialog',
    title: 'UiConfirmDialog | Component Lab',
    loadComponent: () =>
      import('./pages/overlays/ui-confirm-dialog-page').then(m => m.UiConfirmDialogPage),
  },
  {
    path: 'navigation/ui-breadcrumbs',
    title: 'UiBreadcrumbs | Component Lab',
    loadComponent: () =>
      import('./pages/navigation/ui-breadcrumbs-page').then(m => m.UiBreadcrumbsPage),
  },
  {
    path: 'navigation/ui-sidebar',
    title: 'UiSidebar | Component Lab',
    loadComponent: () =>
      import('./pages/navigation/ui-sidebar-page').then(m => m.UiSidebarPage),
  },
  {
    path: 'navigation/ui-sidebar-router',
    title: 'UiSidebar + Angular Router | Component Lab',
    loadComponent: () =>
      import('./pages/navigation/ui-sidebar-router-demo-page')
        .then(m => m.UiSidebarRouterDemoPage),
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'overview',
      },
      {
        path: 'overview',
        title: 'Visão geral | Admin Demo',
        loadComponent: () =>
          import('./pages/navigation/ui-sidebar-router-demo-pages')
            .then(m => m.AdminOverviewPage),
      },
      {
        path: 'requests',
        title: 'Solicitações | Admin Demo',
        loadComponent: () =>
          import('./pages/navigation/ui-sidebar-router-demo-pages')
            .then(m => m.AdminRequestsPage),
      },
      {
        path: 'reports',
        title: 'Relatórios | Admin Demo',
        loadComponent: () =>
          import('./pages/navigation/ui-sidebar-router-demo-pages')
            .then(m => m.AdminReportsPage),
      },
      {
        path: 'settings',
        title: 'Configurações | Admin Demo',
        loadComponent: () =>
          import('./pages/navigation/ui-sidebar-router-demo-pages')
            .then(m => m.AdminSettingsPage),
      },
    ],
  },
  {
    path: 'navigation/ui-pagination',
    title: 'UiPagination | Component Lab',
    loadComponent: () =>
      import('./pages/navigation/ui-pagination-page').then(m => m.UiPaginationPage),
  },
  {
    path: 'data/ui-filter-panel',
    title: 'UiFilterPanel | Component Lab',
    loadComponent: () =>
      import('./pages/data/ui-filter-panel-page').then(m => m.UiFilterPanelPage),
  },
  {
    path: 'data/filtered-list',
    title: 'Listagem integrada | Component Lab',
    loadComponent: () =>
      import('./pages/data/filtered-list-page').then(m => m.FilteredListPage),
  },
  {
    path: 'feedback/ui-alert',
    title: 'UiAlert | Component Lab',
    loadComponent: () => import('./pages/feedback/ui-alert-page').then(m => m.UiAlertPage),
  },
  {
    path: 'feedback/form-alert',
    title: 'FormAlert | Component Lab',
    loadComponent: () => import('./pages/feedback/form-alert-page').then(m => m.FormAlertPage),
  },
  {
    path: 'form-fields/form-input',
    title: 'FormInput | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-input-page').then(m => m.FormInputPage),
  },
  {
    path: 'form-fields/form-textarea',
    title: 'FormTextarea | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-textarea-page').then(m => m.FormTextareaPage),
  },
  {
    path: 'form-fields/form-select',
    title: 'FormSelect | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-select-page').then(m => m.FormSelectPage),
  },
  {
    path: 'form-fields/form-number',
    title: 'FormNumber | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-number-page').then(m => m.FormNumberPage),
  },
  {
    path: 'form-fields/form-date',
    title: 'FormDate | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-date-page').then(m => m.FormDatePage),
  },
  {
    path: 'form-fields/form-time',
    title: 'FormTime | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-time-page').then(m => m.FormTimePage),
  },
  {
    path: 'form-fields/form-date-time',
    title: 'FormDateTime | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-date-time-page').then(m => m.FormDateTimePage),
  },
  {
    path: 'form-fields/form-radio-group',
    title: 'FormRadioGroup | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-radio-group-page').then(m => m.FormRadioGroupPage),
  },
  {
    path: 'form-fields/form-file',
    title: 'FormFile | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-file-page').then(m => m.FormFilePage),
  },
  {
    path: 'form-fields/form-switch',
    title: 'FormSwitch | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-switch-page').then(m => m.FormSwitchPage),
  },
  {
    path: 'form-fields/form-checkbox',
    title: 'FormCheckbox | Component Lab',
    loadComponent: () =>
      import('./pages/forms/fields/form-checkbox-page').then(m => m.FormCheckboxPage),
  },
  {
    path: 'form-groups/form-field-group',
    title: 'FormFieldGroup | Component Lab',
    loadComponent: () =>
      import('./pages/forms/groups/form-field-group-page').then(m => m.FormFieldGroupPage),
  },
  {
    path: 'form-groups/registration',
    title: 'Registration Form | Component Lab',
    loadComponent: () =>
      import('./pages/forms/groups/registration-form-page').then(m => m.RegistrationFormPage),
  },
  {
    path: 'form-groups/multiple-forms',
    title: 'Multiple Forms | Component Lab',
    loadComponent: () =>
      import('./pages/forms/groups/multiple-forms-page').then(m => m.MultipleFormsPage),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
