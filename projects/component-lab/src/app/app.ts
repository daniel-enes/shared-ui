import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { UiConfirmDialogDemoHost } from './components/ui-confirm-dialog-demo-host';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, UiConfirmDialogDemoHost],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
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
        { label: 'UiConfirmDialog', path: '/overlays/ui-confirm-dialog' },
      ],
    },
    {
      label: 'Navigation',
      demos: [{ label: 'UiSidebar', path: '/navigation/ui-sidebar' }],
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
}
