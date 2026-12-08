import { Component, DestroyRef, ElementRef, inject, Renderer2 } from '@angular/core';
import { UiButton } from '../button/button/button';
import { UiModal } from '../modal/modal';
import { UiConfirmDialogService } from './confirm-dialog.service';

@Component({
  selector: 'ui-confirm-dialog-host',
  imports: [UiButton, UiModal],
  templateUrl: './confirm-dialog-host.html',
})
export class UiConfirmDialogHost {
  private readonly confirmDialogService = inject(UiConfirmDialogService);

  protected readonly dialog = this.confirmDialogService.dialog;
  protected readonly open = this.confirmDialogService.open;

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
