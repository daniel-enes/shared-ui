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
      ],
    },
    {
      label: 'Form Groups',
      demos: [
        { label: 'Registration Form', path: '/form-groups/registration' },
        { label: 'Multiple Forms', path: '/form-groups/multiple-forms' },
      ],
    },
  ];
}
