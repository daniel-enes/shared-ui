# Confirmação com resultado booleano

Monte um único `UiConfirmDialogHost` no componente raiz da aplicação. Depois,
injete `UiConfirmDialogService` onde a ação precisa de confirmação e use o valor
resolvido para decidir se continua.

```ts
import { Component, inject, signal } from '@angular/core';
import {
  UiConfirmDialogHost,
  UiConfirmDialogService,
} from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-root',
  imports: [UiConfirmDialogHost],
  template: `
    <button type="button" (click)="removeRecord()">Remover registro</button>
    <p role="status">{{ status() }}</p>
    <ui-confirm-dialog-host />
  `,
})
export class App {
  private readonly confirmDialog = inject(UiConfirmDialogService);

  readonly status = signal('Registro mantido.');

  async removeRecord(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Remover registro',
      message: 'Esta ação não pode ser desfeita.',
      confirmText: 'Remover',
      cancelText: 'Manter registro',
      confirmVariant: 'outline-danger',
    });

    if (!confirmed) {
      this.status.set('Remoção cancelada.');
      return;
    }

    this.status.set('Registro removido.');
  }
}
```

`confirm()` resolve para `true` apenas na confirmação. Cancelamento, fechamento
pelo botão do cabeçalho, backdrop ou Escape resultam em `false`. O exemplo supõe
que o host permanece montado; sem ele, o serviço também resolve `false`, sem
distinguir essa situação de um cancelamento.

Chamadas sucessivas são enfileiradas e apresentadas uma de cada vez. A aplicação
continua responsável por efetuar a remoção real; a confirmação apenas fornece a
decisão booleana.
