import { Component, inject, signal } from '@angular/core';
import { UiButton, UiConfirmDialogService } from 'shared-ui';
import type { UiButtonVariant } from 'shared-ui';

@Component({
  selector: 'app-ui-confirm-dialog-page',
  imports: [UiButton],
  templateUrl: './ui-confirm-dialog-page.html',
})
export class UiConfirmDialogPage {
  private readonly confirmDialog = inject(UiConfirmDialogService);

  protected readonly result = signal('Nenhuma confirmação solicitada.');
  protected readonly publicationCount = signal(0);

  protected async confirmSimple(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      message: 'Deseja continuar com esta ação?',
    });

    this.result.set(confirmed ? 'Confirmação simples: true.' : 'Confirmação simples: false.');
  }

  protected async confirmWithCustomText(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Remover item',
      message: 'Esta ação não pode ser desfeita.',
      confirmText: 'Remover',
      cancelText: 'Manter item',
    });

    this.result.set(
      confirmed ? 'Confirmação personalizada: true.' : 'Confirmação personalizada: false.',
    );
  }

  protected async confirmWithVariant(variant: UiButtonVariant): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Publicar avaliação',
      message: 'Deseja realmente publicar essa avaliação?',
      confirmText: 'Publicar',
      cancelText: 'Cancelar',
      confirmVariant: variant,
    });

    this.result.set(confirmed ? 'Publicação confirmada.' : 'Publicação cancelada.');

    if (confirmed) {
      this.publicationCount.update(count => count + 1);
    }
  }

  protected async confirmConsecutively(): Promise<void> {
    const first = this.confirmDialog.confirm({
      title: 'Primeira confirmação',
      message: 'Esta solicitação deve aparecer primeiro.',
    });
    const second = this.confirmDialog.confirm({
      title: 'Segunda confirmação',
      message: 'Esta solicitação deve aguardar a primeira.',
    });

    const results = await Promise.all([first, second]);
    this.result.set(`Fila concluída: ${results[0]} e ${results[1]}.`);
  }
}
