# Exemplo: agrupamento de campos

`FormFieldGroup` organiza controles relacionados com a semântica nativa
`fieldset`/`legend`. O modelo, os campos e a validação continuam pertencendo ao
consumidor.

## Componente consumidor

```ts
import { Component, signal } from '@angular/core';
import { email, form, required, submit } from '@angular/forms/signals';
import {
  FormDate,
  FormFieldGroup,
  FormInput,
  FormSelect,
  UI_VALIDATION_MESSAGES,
  type FormSelectOption,
  type ValidationMessageConfig,
} from '@daniel-enes/shared-ui';

interface ContactModel {
  name: string;
  email: string;
  country: string;
  appointmentDate: string;
}

const messages: ValidationMessageConfig = {
  defaults: {
    required: 'Preencha este campo.',
    email: 'Informe um email válido.',
  },
  fallback: 'Revise o valor.',
};

@Component({
  standalone: true,
  imports: [FormDate, FormFieldGroup, FormInput, FormSelect],
  providers: [{ provide: UI_VALIDATION_MESSAGES, useValue: messages }],
  templateUrl: './grouped-contact-form.html',
})
export class GroupedContactForm {
  readonly model = signal<ContactModel>({
    name: '',
    email: '',
    country: '',
    appointmentDate: '',
  });
  readonly submitted = signal(false);

  readonly countries: FormSelectOption[] = [
    { label: 'Brasil', value: 'BR' },
    { label: 'Portugal', value: 'PT' },
  ];

  readonly contactForm = form(this.model, path => {
    required(path.name);
    required(path.email);
    email(path.email);
    required(path.country);
    required(path.appointmentDate);
  });

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.submitted.set(false);

    await submit(this.contactForm, {
      action: async () => this.submitted.set(true),
    });
  }
}
```

## Template

```html
<form novalidate (submit)="onSubmit($event)">
  <ui-form-field-group
    label="Dados de contato"
    description="Informe como identificar e localizar esta pessoa."
  >
    <ui-form-input
      [field]="contactForm.name"
      label="Nome"
      inputId="contact-name"
    />
    <ui-form-input
      [field]="contactForm.email"
      label="Email"
      type="email"
      inputId="contact-email"
    />
    <ui-form-select
      [field]="contactForm.country"
      label="País"
      inputId="contact-country"
      placeholder="Selecione um país"
      [options]="countries"
    />
    <ui-form-date
      [field]="contactForm.appointmentDate"
      label="Data de contato"
      inputId="contact-date"
    />
  </ui-form-field-group>

  <button type="submit">Validar contato</button>
  @if (submitted()) {
    <p role="status">Dados válidos.</p>
  }
</form>
```

Cada controle ainda tem seu próprio label. O rótulo do grupo não substitui
labels individuais. A descrição do grupo é visível; consulte a nota de
acessibilidade no [guia de formulários](../../references/forms.md#comportamentos-específicos)
antes de depender de uma associação programática dela.
