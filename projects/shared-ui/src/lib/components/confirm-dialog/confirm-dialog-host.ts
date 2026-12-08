import { Component, DestroyRef, ElementRef, inject, Renderer2 } from '@angular/core';
import { UiButton } from '../button/button/button';
import type { UiButtonVariant } from '../button/button-variant.model';
import { UiModal } from '../modal/modal';
import { UiConfirmDialogService } from './confirm-dialog.service';

const BUTTON_VARIANT_PAIRS: Record<
  UiButtonVariant,
  { solid: UiButtonVariant; outline: UiButtonVariant }
> = {
  primary: { solid: 'primary', outline: 'outline-primary' },
  secondary: { solid: 'secondary', outline: 'outline-secondary' },
  success: { solid: 'success', outline: 'outline-success' },
  danger: { solid: 'danger', outline: 'outline-danger' },
  warning: { solid: 'warning', outline: 'outline-warning' },
  info: { solid: 'info', outline: 'outline-info' },
  light: { solid: 'light', outline: 'outline-light' },
  dark: { solid: 'dark', outline: 'outline-dark' },
  'outline-primary': { solid: 'primary', outline: 'outline-primary' },
  'outline-secondary': { solid: 'secondary', outline: 'outline-secondary' },
  'outline-success': { solid: 'success', outline: 'outline-success' },
  'outline-danger': { solid: 'danger', outline: 'outline-danger' },
  'outline-warning': { solid: 'warning', outline: 'outline-warning' },
  'outline-info': { solid: 'info', outline: 'outline-info' },
  'outline-light': { solid: 'light', outline: 'outline-light' },
  'outline-dark': { solid: 'dark', outline: 'outline-dark' },
};

@Component({
  selector: 'ui-confirm-dialog-host',
  imports: [UiButton, UiModal],
  templateUrl: './confirm-dialog-host.html',
})
export class UiConfirmDialogHost {
  private readonly confirmDialogService = inject(UiConfirmDialogService);

  protected readonly dialog = this.confirmDialogService.dialog;
  protected readonly open = this.confirmDialogService.open;

  protected solidVariant(variant: UiButtonVariant): UiButtonVariant {
    return BUTTON_VARIANT_PAIRS[variant].solid;
  }

  protected cancelVariant(variant: UiButtonVariant): UiButtonVariant {
    return BUTTON_VARIANT_PAIRS[variant].outline;
  }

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
