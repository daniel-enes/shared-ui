# Exemplo: submissão com `FormRoot`

`FormRoot` é fornecido por `@angular/forms/signals`. Ele é opcional e se
integra à submissão configurada em `FormOptions.submission`. Neste fluxo, não
adicione um handler `(submit)` que também chame `submit()`.

## Componente consumidor

```ts
import { Component, signal, viewChild } from '@angular/core';
import {
  FormRoot,
  form,
  required,
} from '@angular/forms/signals';
import {
  FormAlert,
  FormContextDirective,
  FormInput,
  UI_VALIDATION_MESSAGES,
  type ValidationMessageConfig,
} from '@daniel-enes/shared-ui';

interface ProfileModel {
  name: string;
}

const messages: ValidationMessageConfig = {
  defaults: { required: 'Informe seu nome.' },
  fallback: 'Revise o formulário.',
};

@Component({
  standalone: true,
  imports: [FormRoot, FormAlert, FormContextDirective, FormInput],
  providers: [{ provide: UI_VALIDATION_MESSAGES, useValue: messages }],
  templateUrl: './profile-form.html',
})
export class ProfileForm {
  private readonly formContext = viewChild(FormContextDirective);

  readonly model = signal<ProfileModel>({ name: '' });
  readonly savedName = signal<string | null>(null);

  readonly profileForm = form(this.model, path => {
    required(path.name);
  }, {
    submission: {
      action: async () => {
        const payload = { ...this.model() };
        await this.saveProfile(payload);
      },
      onInvalid: () => this.formContext()?.requestAlertFocus(),
    },
  });

  private async saveProfile(data: ProfileModel): Promise<void> {
    // Simula uma operação assíncrona; use aqui o serviço da aplicação.
    await Promise.resolve();
    this.savedName.set(data.name);
  }
}
```

## Template

```html
<form [formRoot]="profileForm" uiFormContext>
  <ui-form-alert
    [form]="profileForm"
    title="Não foi possível salvar o perfil."
    instructions="Verifique os problemas abaixo."
  />
  <ui-form-input
    [field]="profileForm.name"
    label="Nome"
    returnToAlertLabel="Voltar ao resumo de erros"
  />
  <button type="submit">Salvar perfil</button>

  @if (savedName(); as name) {
    <p role="status">Perfil salvo para {{ name }}.</p>
  }
</form>
```

`onInvalid` é a integração explícita com o resumo Shared UI: ele pede ao
`FormContextDirective` que mostre e foque `FormAlert`. A validação continua
sendo configurada em `form()`. Quando a aplicação preferir controlar a
submissão manualmente, use o padrão de
[validação e resumo](./validation-error-summary.md) sem `FormRoot`.
