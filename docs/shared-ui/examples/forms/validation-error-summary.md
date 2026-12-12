# Exemplo: validações e resumo de erros

O exemplo combina erros por campo e uma validação da raiz do formulário. O
consumidor configura os textos, solicita o foco do resumo quando a submissão é
inválida e deixa `FormAlert` apresentar os erros.

## Componente consumidor

```ts
import { Component, signal } from '@angular/core';
import {
  email,
  form,
  minLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import {
  FormAlert,
  FormContextDirective,
  FormInput,
  UI_VALIDATION_MESSAGES,
  type ValidationMessageConfig,
} from '@daniel-enes/shared-ui';

interface AccountModel {
  email: string;
  password: string;
  confirmPassword: string;
}

const messages: ValidationMessageConfig = {
  fields: {
    email: {
      required: 'Informe seu email.',
      email: 'O email não tem um formato válido.',
    },
    password: {
      required: 'Informe uma senha.',
      minLength: 'A senha deve ter pelo menos 8 caracteres.',
    },
    confirmPassword: {
      required: 'Confirme sua senha.',
    },
  },
  form: {
    passwordMismatch: 'As senhas não coincidem.',
  },
  fallback: 'Revise os dados do formulário.',
};

@Component({
  standalone: true,
  imports: [FormAlert, FormContextDirective, FormInput],
  providers: [{ provide: UI_VALIDATION_MESSAGES, useValue: messages }],
  templateUrl: './account-form.html',
})
export class AccountForm {
  readonly model = signal<AccountModel>({
    email: '',
    password: '',
    confirmPassword: '',
  });
  readonly created = signal(false);

  readonly accountForm = form(this.model, path => {
    required(path.email);
    email(path.email);
    required(path.password);
    minLength(path.password, 8);
    required(path.confirmPassword);

    validate(path, ({ value }) => {
      const { password, confirmPassword } = value();
      return !confirmPassword || password === confirmPassword
        ? null
        : { kind: 'passwordMismatch' };
    });
  });

  async onSubmit(event: Event, context: FormContextDirective): Promise<void> {
    event.preventDefault();
    this.created.set(false);

    await submit(this.accountForm, {
      action: async () => {
        this.created.set(true);
      },
      onInvalid: () => context.requestAlertFocus(),
    });
  }
}
```

## Template

```html
<form
  uiFormContext
  #formContext="uiFormContext"
  novalidate
  (submit)="onSubmit($event, formContext)"
>
  <ui-form-alert
    [form]="accountForm"
    title="Não foi possível criar a conta."
    instructions="Verifique os problemas abaixo."
  />

  <ui-form-input
    [field]="accountForm.email"
    label="Email"
    type="email"
    fieldName="email"
    returnToAlertLabel="Voltar ao resumo de erros"
  />
  <ui-form-input
    [field]="accountForm.password"
    label="Senha"
    type="password"
    fieldName="password"
    returnToAlertLabel="Voltar ao resumo de erros"
  />
  <ui-form-input
    [field]="accountForm.confirmPassword"
    label="Confirmar senha"
    type="password"
    fieldName="confirmPassword"
    returnToAlertLabel="Voltar ao resumo de erros"
  />

  <button type="submit">Criar conta</button>
  @if (created()) {
    <p role="status">Conta criada.</p>
  }
</form>
```

`uiFormContext` cria o contexto neste formulário; `FormAlert` deve permanecer
dentro dele. `fieldName` associa cada controle às chaves `fields` da
configuração. O erro `passwordMismatch` pertence à raiz e por isso usa a seção
`form`.
