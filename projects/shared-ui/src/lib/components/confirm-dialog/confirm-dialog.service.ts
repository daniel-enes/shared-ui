import { computed, Injectable, signal } from '@angular/core';
import type { UiButtonVariant } from '../button/button-variant.model';

export interface UiConfirmDialogOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: UiButtonVariant;
}

export interface UiConfirmDialogData {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  confirmVariant: UiButtonVariant;
}

interface ConfirmationRequest {
  data: UiConfirmDialogData;
  resolve: (confirmed: boolean) => void;
  settled: boolean;
}

@Injectable({ providedIn: 'root' })
export class UiConfirmDialogService {
  private readonly activeRequest = signal<ConfirmationRequest | null>(null);
  private readonly isOpen = signal(false);
  private readonly queue: ConfirmationRequest[] = [];
  private hostAttached = false;
  private closingResult: boolean | null = null;

  readonly dialog = computed(() => this.activeRequest()?.data ?? null);
  readonly open = this.isOpen.asReadonly();

  confirm(options: UiConfirmDialogOptions): Promise<boolean> {
    if (!this.hostAttached) {
      return Promise.resolve(false);
    }

    return new Promise(resolve => {
      this.queue.push({
        data: {
          title: options.title ?? 'Confirmar ação',
          message: options.message,
          confirmText: options.confirmText ?? 'Confirmar',
          cancelText: options.cancelText ?? 'Cancelar',
          confirmVariant: options.confirmVariant ?? 'primary',
        },
        resolve,
        settled: false,
      });

      this.presentNext();
    });
  }

  /** @internal Registers the single application-level host. */
  registerHost(): () => void {
    if (this.hostAttached) {
      throw new Error('Only one UiConfirmDialogHost can be registered.');
    }

    this.hostAttached = true;
    let registered = true;

    return () => {
      if (!registered) {
        return;
      }

      registered = false;
      this.hostAttached = false;
      this.cancelOutstandingRequests();
    };
  }

  /** @internal Called by the host when a user or the modal requests a close. */
  requestClose(confirmed: boolean): void {
    if (!this.activeRequest() || this.closingResult !== null) {
      return;
    }

    this.closingResult = confirmed;
    this.isOpen.set(false);
  }

  /** @internal Called after Bootstrap finishes hiding the modal. */
  modalHidden(): void {
    const request = this.activeRequest();

    if (!request) {
      return;
    }

    this.activeRequest.set(null);
    this.isOpen.set(false);
    this.resolveRequest(request, this.closingResult ?? false);
    this.closingResult = null;
    this.presentNext();
  }

  private presentNext(): void {
    if (this.activeRequest()) {
      return;
    }

    const next = this.queue.shift();

    if (!next) {
      this.isOpen.set(false);
      return;
    }

    this.activeRequest.set(next);
    this.closingResult = null;
    this.isOpen.set(true);
  }

  private cancelOutstandingRequests(): void {
    const active = this.activeRequest();
    const queued = this.queue.splice(0);

    this.activeRequest.set(null);
    this.isOpen.set(false);
    this.closingResult = null;

    if (active) {
      this.resolveRequest(active, false);
    }

    for (const request of queued) {
      this.resolveRequest(request, false);
    }
  }

  private resolveRequest(request: ConfirmationRequest, confirmed: boolean): void {
    if (request.settled) {
      return;
    }

    request.settled = true;
    request.resolve(confirmed);
  }
}
