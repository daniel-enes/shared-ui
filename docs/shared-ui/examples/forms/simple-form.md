# Exemplo: formulário simples

Este exemplo mantém os valores em um modelo Signal Forms, valida nome e email
e trata os dados na ação de submissão da aplicação.

## Componente consumidor

```ts
import { Component, signal } from '@angular/core';
import { email, form, required, submit } from '@angular/forms/signals';
import {
  FormInput,
  FormSwitch,
  UI_VALIDATION_MESSAGES,
  type FormInputType,
  type FormSwitchLabelPosition,
  type ValidationMessageConfig,
} from '@daniel-enes/shared-ui';

interface ContactModel {
  name: string;
  email: string;
  notifications: boolean;
}

const messages: ValidationMessageConfig = {
  defaults: {
    required: 'Este campo é obrigatório.',
    email: 'Informe um email válido.',
  },
  fallback: 'Revise o valor informado.',
};

@Component({
  standalone: true,
  imports: [FormInput, FormSwitch],
  providers: [{ provide: UI_VALIDATION_MESSAGES, useValue: messages }],
  templateUrl: './simple-contact-form.html',
})
export class SimpleContactForm {
  readonly model = signal<ContactModel>({
    name: '',
    email: '',
    notifications: false,
  });
  readonly saved = signal<ContactModel | null>(null);

  readonly emailType: FormInputType = 'email';
  readonly switchLabelPosition: FormSwitchLabelPosition = 'end';

  readonly contactForm = form(this.model, path => {
    required(path.name);
    required(path.email);
    email(path.email);
  });

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();

    await submit(this.contactForm, {
      action: async () => {
        // A aplicação escolhe como persistir ou encaminhar os dados.
        this.saved.set({ ...this.model() });
      },
    });
  }
}
```

## Template

```html
<form novalidate (submit)="onSubmit($event)">
  <ui-form-input [field]="contactForm.name" label="Nome" />
  <ui-form-input
    [field]="contactForm.email"
    label="Email"
    [type]="emailType"
  />
  <ui-form-switch
    [field]="contactForm.notifications"
    label="Receber notificações"
    [labelPosition]="switchLabelPosition"
  />

  <button type="submit" [disabled]="contactForm().submitting()">
    Salvar contato
  </button>
</form>

@if (saved(); as contact) {
  <p role="status">Contato salvo para {{ contact.name }}.</p>
}
```

O exemplo não cria cópias reativas independentes para cada campo. O `FieldTree`
faz a ligação entre os componentes e `model`.
