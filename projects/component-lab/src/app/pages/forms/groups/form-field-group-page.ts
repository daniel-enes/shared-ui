import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { email, form, required, submit } from '@angular/forms/signals';
import { FormFieldGroup, FormInput, FormSelect, type FormSelectOption } from '@daniel-enes/shared-ui';

interface ContactModel {
  firstName: string;
  email: string;
  country: string;
}

@Component({
  selector: 'app-form-field-group-page',
  imports: [FormFieldGroup, FormInput, FormSelect, JsonPipe],
  templateUrl: './form-field-group-page.html',
})
export class FormFieldGroupPage {
  protected readonly model = signal<ContactModel>({
    firstName: '',
    email: '',
    country: 'BR',
  });
  protected readonly submitted = signal(false);

  protected readonly contactForm = form(this.model, path => {
    required(path.firstName);
    required(path.email);
    email(path.email);
    required(path.country);
  });

  protected readonly countries: FormSelectOption[] = [
    { label: 'Brasil', value: 'BR' },
    { label: 'Portugal', value: 'PT' },
    { label: 'Outro', value: 'OTHER' },
  ];

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.submitted.set(false);

    await submit(this.contactForm, {
      action: async () => this.submitted.set(true),
    });
  }
}
