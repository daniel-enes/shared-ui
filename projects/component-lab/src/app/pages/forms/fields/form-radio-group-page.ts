import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { disabled, form, required } from '@angular/forms/signals';
import { FormRadioGroup, type FormRadioGroupOption } from '@daniel-enes/shared-ui';

interface FormRadioGroupModel {
  contactMethod: string;
}

@Component({
  selector: 'app-form-radio-group-page',
  imports: [FormRadioGroup, JsonPipe],
  templateUrl: './form-radio-group-page.html',
})
export class FormRadioGroupPage {
  protected readonly model = signal<FormRadioGroupModel>({
    contactMethod: '',
  });
  protected readonly isDisabled = signal(false);
  protected readonly inline = signal(false);

  protected readonly contactForm = form(this.model, path => {
    required(path.contactMethod);
    disabled(path.contactMethod, { when: () => this.isDisabled() });
  });

  protected readonly contactMethods: FormRadioGroupOption[] = [
    { label: 'Email', value: 'email' },
    { label: 'Telefone', value: 'phone' },
    { label: 'Mensagem de texto', value: 'sms' },
  ];
}
