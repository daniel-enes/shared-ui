import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { disabled, form, required } from '@angular/forms/signals';
import { FormSelect, type FormSelectOption } from '@daniel-enes/shared-ui';

interface FormSelectModel {
  country: string;
}

@Component({
  selector: 'app-form-select-page',
  imports: [FormSelect, JsonPipe],
  templateUrl: './form-select-page.html',
})
export class FormSelectPage {
  protected readonly model = signal<FormSelectModel>({ country: '' });
  protected readonly isDisabled = signal(false);

  protected readonly countryForm = form(this.model, path => {
    required(path.country);
    disabled(path.country, { when: () => this.isDisabled() });
  });

  protected readonly countries: FormSelectOption[] = [
    { label: 'Brasil', value: 'BR' },
    { label: 'Finlândia', value: 'FI' },
    { label: 'Indonésia', value: 'ID' },
    { label: 'Portugal', value: 'PT' },
    { label: 'Opção indisponível', value: 'XX', disabled: true },
  ];
}
