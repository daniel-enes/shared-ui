import { Component, inject, signal } from '@angular/core';
import { UiButton, UiConfirmDialogService } from '@daniel-enes/shared-ui';
import { UiConfirmDialogDemoSettings } from '../../components/ui-confirm-dialog-demo-settings';
import type {
  UiConfirmDialogDemoColor,
  UiConfirmDialogDemoStyle,
} from '../../components/ui-confirm-dialog-demo-settings';

@Component({
  selector: 'app-ui-confirm-dialog-page',
  imports: [UiButton],
  templateUrl: './ui-confirm-dialog-page.html',
})
export class UiConfirmDialogPage {
  private readonly confirmDialog = inject(UiConfirmDialogService);

  protected readonly appearance = inject(UiConfirmDialogDemoSettings);
  protected readonly result = signal('Nenhuma confirmação solicitada.');
  protected readonly publicationCount = signal(0);
  protected readonly colors: ReadonlyArray<{
    label: string;
    value: UiConfirmDialogDemoColor;
  }> = [
    { label: 'Primary', value: 'primary' },
    { label: 'Secondary', value: 'secondary' },
    { label: 'Success', value: 'success' },
    { label: 'Danger', value: 'danger' },
    { label: 'Warning', value: 'warning' },
    { label: 'Info', value: 'info' },
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' },
  ];
  protected readonly styles: ReadonlyArray<{
    label: string;
    value: UiConfirmDialogDemoStyle;
  }> = [
    { label: 'Sólido', value: 'solid' },
    { label: 'Outline', value: 'outline' },
  ];

  protected async confirmSimple(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Confirmar ação',
      message: 'Deseja continuar com esta ação?',
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      confirmVariant: this.appearance.confirmVariant(),
    });

    this.result.set(confirmed ? 'Confirmação simples: true.' : 'Confirmação simples: false.');
  }

  protected async confirmWithCustomText(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Remover item',
      message: 'Esta ação não pode ser desfeita.',
      confirmText: 'Remover',
      cancelText: 'Manter item',
      confirmVariant: this.appearance.confirmVariant(),
    });

    this.result.set(
      confirmed ? 'Confirmação personalizada: true.' : 'Confirmação personalizada: false.',
    );
  }

  protected async confirmWithVariant(): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Publicar avaliação',
      message: 'Deseja realmente publicar essa avaliação?',
      confirmText: 'Publicar',
      cancelText: 'Cancelar',
      confirmVariant: this.appearance.confirmVariant(),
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
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      confirmVariant: this.appearance.confirmVariant(),
    });
    const second = this.confirmDialog.confirm({
      title: 'Segunda confirmação',
      message: 'Esta solicitação deve aguardar a primeira.',
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      confirmVariant: this.appearance.confirmVariant(),
    });

    const results = await Promise.all([first, second]);
    this.result.set(`Fila concluída: ${results[0]} e ${results[1]}.`);
  }

  protected setConfirmColor(value: string): void {
    const color = this.colors.find(option => option.value === value)?.value;

    if (!color) {
      throw new Error(`Unsupported confirmation button color: ${value}`);
    }

    this.appearance.confirmColor.set(color);
  }

  protected setCancelColor(value: string): void {
    const color = this.colors.find(option => option.value === value)?.value;

    if (!color) {
      throw new Error(`Unsupported cancellation button color: ${value}`);
    }

    this.appearance.cancelColor.set(color);
  }

  protected setConfirmStyle(value: string): void {
    const style = this.styles.find(option => option.value === value)?.value;

    if (!style) {
      throw new Error(`Unsupported confirmation button style: ${value}`);
    }

    this.appearance.confirmStyle.set(style);
  }

  protected setCancelStyle(value: string): void {
    const style = this.styles.find(option => option.value === value)?.value;

    if (!style) {
      throw new Error(`Unsupported cancellation button style: ${value}`);
    }

    this.appearance.cancelStyle.set(style);
  }
}
