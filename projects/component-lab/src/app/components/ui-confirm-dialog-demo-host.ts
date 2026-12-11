import { Component, DestroyRef, ElementRef, inject, Renderer2 } from '@angular/core';
import {
  UiButton,
  UiConfirmDialogService,
  UiModal,
} from '@daniel-enes/shared-ui';
import { UiConfirmDialogDemoSettings } from './ui-confirm-dialog-demo-settings';

@Component({
  selector: 'app-ui-confirm-dialog-demo-host',
  imports: [UiButton, UiModal],
  templateUrl: './ui-confirm-dialog-demo-host.html',
})
export class UiConfirmDialogDemoHost {
  private readonly confirmDialogService = inject(UiConfirmDialogService);

  protected readonly dialog = this.confirmDialogService.dialog;
  protected readonly open = this.confirmDialogService.open;
  protected readonly appearance = inject(UiConfirmDialogDemoSettings);

  constructor() {
    const unregisterHost = this.confirmDialogService.registerHost();
    const hostElement = inject(ElementRef<HTMLElement>).nativeElement;
    const renderer = inject(Renderer2);
    const unlistenHidden = renderer.listen(hostElement, 'hidden.bs.modal', () => {
      this.confirmDialogService.modalHidden();
    });

    inject(DestroyRef).onDestroy(() => {
      unlistenHidden();
      unregisterHost();
    });
  }

  protected onOpenChange(open: boolean): void {
    if (!open) {
      this.confirmDialogService.requestClose(false);
    }
  }

  protected cancel(): void {
    this.confirmDialogService.requestClose(false);
  }

  protected confirm(): void {
    this.confirmDialogService.requestClose(true);
  }
}
