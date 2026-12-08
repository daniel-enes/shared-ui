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
    path: 'overlays/ui-confirm-dialog',
    title: 'UiConfirmDialog | Component Lab',
    loadComponent: () =>
      import('./pages/overlays/ui-confirm-dialog-page').then(m => m.UiConfirmDialogPage),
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
