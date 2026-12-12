# Alerta dispensável com estado controlado

`dismissed` é uma notificação para o consumidor, não uma ordem interna para
ocultar o alerta. Este exemplo mostra a aplicação atualizando `visible` depois do
evento e oferecendo uma ação para exibir a mensagem novamente.

```ts
import { Component, signal } from '@angular/core';
import { UiAlert } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-maintenance-notice',
  imports: [UiAlert],
  template: `
    <button type="button" (click)="showAgain()">Exibir aviso</button>

    <ui-alert
      [message]="message()"
      variant="warning"
      [visible]="visible()"
      [dismissible]="true"
      dismissLabel="Fechar aviso de manutenção"
      (dismissed)="onDismissed()"
    />

    <p aria-live="polite">Avisos fechados: {{ dismissedCount() }}</p>
  `,
})
export class MaintenanceNotice {
  readonly message = signal('A manutenção está prevista para as 22h.');
  readonly visible = signal(true);
  readonly dismissedCount = signal(0);

  onDismissed(): void {
    this.dismissedCount.update(count => count + 1);
    this.visible.set(false);
  }

  showAgain(): void {
    this.visible.set(true);
  }
}
```

O título é opcional neste exemplo. `dismissLabel` continua obrigatório e fornece
um nome compreensível para o botão de fechamento; a mensagem visível, por si só,
não substitui esse nome acessível.
