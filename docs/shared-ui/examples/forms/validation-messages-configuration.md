# Exemplo: configuração de mensagens de validação

Este exemplo separa as mensagens globais da aplicação em um arquivo próprio e
mostra como um formulário pode substituir mensagens específicas sem duplicar
toda a configuração global. Os nomes `required`, `email` e `minLength` são
produzidos pelos validadores do Angular Signal Forms; `passwordMismatch` é um
erro personalizado associado à raiz do formulário.

## Arquivo de mensagens

Crie `src/app/config/validation-messages.ts`:

```ts
import type { ValidationError } from '@angular/forms/signals';
import type {
  ValidationMessageConfig,
  ValidationMessageMap,
  ValidationMessageValue,
} from '@daniel-enes/shared-ui';

const emailMessages: ValidationMessageMap = {
  required: 'Informe seu email.',
  email: 'Informe um endereço de email válido.',
};

const passwordMessages: ValidationMessageMap = {
  required: 'Informe uma senha.',
  minLength: 'A senha deve ter pelo menos 8 caracteres.',
};

const dynamicFallback: ValidationMessageValue = (error: ValidationError) =>
  `Revise o valor informado. Regra de validação: ${error.kind}.`;

export const validationMessages: ValidationMessageConfig = {
  fields: {
    email: emailMessages,
    password: passwordMessages,
    confirmPassword: {
      required: 'Confirme sua senha.',
    },
  },
  form: {
    passwordMismatch: 'As senhas não coincidem.',
  },
  defaults: {
    required: 'Este campo é obrigatório.',
    email: 'Informe um endereço de email válido.',
    minLength: 'O valor informado é muito curto.',
    maxLength: 'O valor informado é muito longo.',
    pattern: 'O formato informado é inválido.',
  },
  fallback: dynamicFallback,
};
```

`ValidationMessageMap` associa códigos de erro a textos estáticos ou funções.
`ValidationMessageValue` também permite tipar uma função que recebe o
`ValidationError` do Angular Signal Forms. O fallback acima usa `error.kind`
para produzir uma mensagem dinâmica; em uma aplicação real, adapte o texto e
evite expor identificadores internos caso isso não seja adequado aos usuários.

## Registro global em `app.config.ts`

Importe o objeto tipado e forneça-o pelo token público
`UI_VALIDATION_MESSAGES`:

```ts
import { ApplicationConfig } from '@angular/core';
import { UI_VALIDATION_MESSAGES } from '@daniel-enes/shared-ui';
import { validationMessages } from './config/validation-messages';

export const appConfig: ApplicationConfig = {
  providers: [
    {
      provide: UI_VALIDATION_MESSAGES,
      useValue: validationMessages,
    },
  ],
};
```

O token configura mensagens globais para os componentes Shared UI da aplicação.
Os componentes continuam lendo o estado e os erros produzidos pelos
validadores configurados pelo consumidor.

## Uso nos campos e em `FormAlert`

O exemplo abaixo fornece ainda uma configuração local. Ela substitui a
mensagem global de `minLength` para `password` e a mensagem global do erro de
formulário `passwordMismatch`. As mensagens locais ausentes continuam podendo
ser resolvidas pela configuração global.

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
  type ValidationMessageConfig,
} from '@daniel-enes/shared-ui';

interface AccountModel {
  email: string;
  password: string;
  confirmPassword: string;
}

@Component({
  standalone: true,
  imports: [FormAlert, FormContextDirective, FormInput],
  templateUrl: './account-form.html',
})
export class AccountForm {
  readonly model = signal<AccountModel>({
    email: '',
    password: '',
    confirmPassword: '',
  });
  readonly saved = signal(false);

  readonly localMessages: ValidationMessageConfig = {
    fields: {
      password: {
        minLength: 'Escolha uma senha com pelo menos 8 caracteres.',
      },
    },
    form: {
      passwordMismatch: 'Digite a mesma senha nos dois campos.',
    },
  };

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

  async onSubmit(
    event: Event,
    context: FormContextDirective,
  ): Promise<void> {
    event.preventDefault();
    this.saved.set(false);

    await submit(this.accountForm, {
      action: async () => this.saved.set(true),
      onInvalid: () => context.requestAlertFocus(),
    });
  }
}
```

No template `account-form.html`, forneça a mesma configuração local ao resumo e
aos campos correspondentes. `fieldName` deve corresponder às chaves em
`fields`; o erro `passwordMismatch` é associado à raiz e usa a seção `form`.

```html
<form
  uiFormContext
  #formContext="uiFormContext"
  novalidate
  (submit)="onSubmit($event, formContext)"
>
  <ui-form-alert
    [form]="accountForm"
    [messages]="localMessages"
    title="Não foi possível criar a conta."
    instructions="Verifique os problemas abaixo."
  />

  <ui-form-input
    [field]="accountForm.email"
    label="Email"
    type="email"
    fieldName="email"
    [messages]="localMessages"
    returnToAlertLabel="Voltar ao resumo de erros"
  />
  <ui-form-input
    [field]="accountForm.password"
    label="Senha"
    type="password"
    fieldName="password"
    [messages]="localMessages"
    returnToAlertLabel="Voltar ao resumo de erros"
  />
  <ui-form-input
    [field]="accountForm.confirmPassword"
    label="Confirmar senha"
    type="password"
    fieldName="confirmPassword"
    [messages]="localMessages"
    returnToAlertLabel="Voltar ao resumo de erros"
  />

  <button type="submit" [disabled]="accountForm().submitting()">
    Criar conta
  </button>

  @if (saved()) {
    <p role="status">Conta criada.</p>
  }
</form>
```

Se um campo não precisar de override, omita `[messages]` nele ou mantenha a
configuração local sem aquela chave: o serviço ainda consulta a configuração
global. A configuração local também pode acrescentar mensagens para erros
customizados sem substituir os demais textos globais.

## Precedência e ausência de mensagem

Para erros de campo, o serviço procura nesta ordem: mensagem local para o
campo e `error.kind`, mensagem global para o campo e `error.kind`, defaults
locais, defaults globais, fallback local e fallback global. `FormAlert` segue
a mesma resolução: usa a seção `form` para erros associados à raiz do
formulário e a chave do campo para erros de campo.

As configurações não são combinadas previamente em um único objeto; cada
mensagem é resolvida seguindo essa precedência. Uma configuração local parcial
complementa a global, enquanto uma entrada local para a mesma chave tem
prioridade. Se nenhum nível fornecer uma mensagem ou fallback, o
`ValidationMessageService` lança um erro de configuração explícito. A
biblioteca não inventa um texto padrão.
