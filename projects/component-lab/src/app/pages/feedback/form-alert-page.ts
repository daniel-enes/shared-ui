import { Component, signal } from '@angular/core';
import {
  email,
  form,
  minLength,
  required,
  submit,
} from '@angular/forms/signals';
import { FormAlert, FormContextDirective, FormInput } from '@daniel-enes/shared-ui';

interface ContactModel {
  name: string;
  email: string;
}

@Component({
  selector: 'app-form-alert-page',
  imports: [FormAlert, FormContextDirective, FormInput],
  templateUrl: './form-alert-page.html',
})
export class FormAlertPage {
  protected readonly model = signal<ContactModel>({ name: '', email: '' });
  protected readonly submitted = signal(false);

  protected readonly contactForm = form(this.model, path => {
    required(path.name);
    minLength(path.name, 3);
    required(path.email);
    email(path.email);
  });

  protected async onSubmit(event: Event, context: FormContextDirective): Promise<void> {
    event.preventDefault();
    this.submitted.set(false);

    await submit(this.contactForm, {
      action: async () => this.submitted.set(true),
      onInvalid: () => context.requestAlertFocus(),
    });
  }
}
