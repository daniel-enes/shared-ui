# Exemplo: submissão assíncrona

Signal Forms mantém o estado `submitting()` durante a ação assíncrona. A
aplicação decide como persistir os dados e como apresentar o resultado.

## Componente consumidor

```ts
import { Component, signal } from '@angular/core';
import { form, required, submit } from '@angular/forms/signals';
import {
  FormInput,
  UI_VALIDATION_MESSAGES,
  type ValidationMessageConfig,
} from '@daniel-enes/shared-ui';

interface RequestModel {
  subject: string;
}

const messages: ValidationMessageConfig = {
  defaults: { required: 'Informe o assunto.' },
  fallback: 'Revise o formulário.',
};

@Component({
  standalone: true,
  imports: [FormInput],
  providers: [{ provide: UI_VALIDATION_MESSAGES, useValue: messages }],
  templateUrl: './request-form.html',
})
export class RequestForm {
  readonly model = signal<RequestModel>({ subject: '' });
  readonly savedSubject = signal<string | null>(null);

  readonly requestForm = form(this.model, path => {
    required(path.subject);
  });

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.savedSubject.set(null);

    await submit(this.requestForm, {
      action: async () => {
        const payload = { ...this.model() };
        await this.persistLocally(payload);
      },
    });
  }

  private persistLocally(data: RequestModel): Promise<void> {
    // Substitua esta simulação pelo serviço da aplicação.
    return new Promise(resolve => {
      setTimeout(() => {
        this.savedSubject.set(data.subject);
        resolve();
      }, 400);
    });
  }
}
```

## Template

```html
<form novalidate (submit)="onSubmit($event)">
  <ui-form-input
    [field]="requestForm.subject"
    label="Assunto"
  />

  <button type="submit" [disabled]="requestForm().submitting()">
    Enviar solicitação
  </button>

  <p role="status">
    @if (requestForm().submitting()) {
      Salvando solicitação...
    } @else if (savedSubject(); as subject) {
      Solicitação salva: {{ subject }}.
    }
  </p>
</form>
```

O botão de envio fica desabilitado enquanto `requestForm().submitting()` for
verdadeiro, e uma região `status` informa o progresso e o resultado. Em uma
integração real, a aplicação também deve tratar falhas do serviço e apresentar
um estado de erro localizado; o componente de campo não executa nem interpreta
a requisição.
