import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { disabled, form } from '@angular/forms/signals';
import { FormSwitch } from '@daniel-enes/shared-ui';

interface FormSwitchModel {
  notificationsEnabled: boolean;
}

@Component({
  selector: 'app-form-switch-page',
  imports: [FormSwitch, JsonPipe],
  templateUrl: './form-switch-page.html',
})
export class FormSwitchPage {
  protected readonly model = signal<FormSwitchModel>({
    notificationsEnabled: true,
  });
  protected readonly isDisabled = signal(false);
  protected readonly labelPosition = signal<'start' | 'end'>('end');

  protected readonly settingsForm = form(this.model, path => {
    disabled(path.notificationsEnabled, { when: () => this.isDisabled() });
  });
}
