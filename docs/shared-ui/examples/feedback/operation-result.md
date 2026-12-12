# Feedback do resultado de uma operação

Este exemplo mantém o controle da operação e da mensagem na aplicação. O método
`persistProfile` simula uma operação assíncrona; em um consumidor real, substitua-o
pelo serviço já utilizado pela aplicação.

```ts
import { Component, signal } from '@angular/core';
import { UiAlert } from '@daniel-enes/shared-ui';
import type { UiAlertVariant } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-profile-save',
  imports: [UiAlert],
  templateUrl: './profile-save.html',
})
export class ProfileSave {
  readonly title = signal('');
  readonly message = signal('');
  readonly variant = signal<UiAlertVariant>('success');
  readonly visible = signal(false);
  readonly simulateFailure = signal(false);

  setSimulateFailure(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.simulateFailure.set(event.currentTarget.checked);
    }
  }

  async save(): Promise<void> {
    this.visible.set(false);

    try {
      await this.persistProfile();
      this.title.set('Perfil atualizado');
      this.message.set('As alterações foram salvas.');
      this.variant.set('success');
    } catch (error) {
      this.title.set('Não foi possível salvar');
      this.message.set(
        error instanceof Error ? error.message : 'Tente novamente.',
      );
      this.variant.set('danger');
    }

    this.visible.set(true);
  }

  private async persistProfile(): Promise<void> {
    await new Promise<void>(resolve => setTimeout(resolve, 200));

    if (this.simulateFailure()) {
      throw new Error('O serviço não concluiu a gravação.');
    }
  }
}
```

```html
<label>
  <input
    type="checkbox"
    [checked]="simulateFailure()"
    (change)="setSimulateFailure($event)"
  />
  Simular falha
</label>

<button type="button" (click)="save()">Salvar perfil</button>

<ui-alert
  [title]="title()"
  [message]="message()"
  [variant]="variant()"
  [visible]="visible()"
  dismissLabel="Fechar mensagem"
/>
```

`dismissible` não está ativado, então a aplicação oculta o alerta quando iniciar
uma nova operação ou quando seu fluxo determinar. A variante comunica a
apresentação; o texto também explicita o resultado.
