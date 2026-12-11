import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { disabled, form, validate } from '@angular/forms/signals';
import { FormCheckbox, type ValidationMessageConfig } from '@daniel-enes/shared-ui';

interface FormCheckboxModel {
  acceptTerms: boolean;
  productUpdates: boolean;
  eventInvitations: boolean;
}

@Component({
  selector: 'app-form-checkbox-page',
  imports: [FormCheckbox, JsonPipe],
  templateUrl: './form-checkbox-page.html',
})
export class FormCheckboxPage {
  protected readonly model = signal<FormCheckboxModel>({
    acceptTerms: false,
    productUpdates: true,
    eventInvitations: false,
  });
  protected readonly isDisabled = signal(false);
  protected readonly messages: ValidationMessageConfig = {
    fields: {
      acceptTerms: {
        termsNotAccepted: 'Marque esta opção para prosseguir.',
      },
    },
  };

  protected readonly preferencesForm = form(this.model, path => {
    validate(path.acceptTerms, ({ value }) =>
      value() ? null : { kind: 'termsNotAccepted' },
    );
    disabled(path.acceptTerms, { when: () => this.isDisabled() });
  });
}
