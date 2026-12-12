# Confirm before a consumer action

Mount one `UiConfirmDialogHost` in a persistent root or shell. The service
returns a boolean; the consumer performs the action only after confirmation.

```ts
import { Component, inject, signal } from '@angular/core';
import {
  UiConfirmDialogHost,
  UiConfirmDialogService,
} from '@daniel-enes/shared-ui';

@Component({
  standalone: true,
  imports: [UiConfirmDialogHost],
  template: `
    <button type="button" (click)="removeRecord()">Remove record</button>
    <p role="status">{{ status() }}</p>
    <ui-confirm-dialog-host />
  `,
})
export class App {
  private readonly confirmDialog = inject(UiConfirmDialogService);
  readonly status = signal('Record retained.');

  async removeRecord(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Remove record',
      message: 'This action cannot be undone.',
      confirmText: 'Remove',
      cancelText: 'Keep record',
      confirmVariant: 'outline-danger',
    });

    if (!confirmed) return;
    await this.deleteRecord();
    this.status.set('Record removed.');
  }

  private async deleteRecord(): Promise<void> {
    // Call the consumer application's data service here.
    await Promise.resolve();
  }
}
```

Cancellation, close, Escape, backdrop dismissal, or a missing host resolve
`false`. Keep the host mounted to avoid treating a missing host like a normal
user cancellation.
