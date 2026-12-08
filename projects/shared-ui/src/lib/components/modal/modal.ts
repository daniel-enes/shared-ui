import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  model,
  viewChild,
} from '@angular/core';
import Modal from 'bootstrap/js/dist/modal';
import { UniqueIdService } from '../../forms/services/unique-id.service';

interface BootstrapModalInstance {
  show(): void;
  hide(): void;
  dispose(): void;
}

@Component({
  selector: 'ui-modal',
  templateUrl: './modal.html',
  styleUrl: './modal.scss',
})
export class UiModal {
  readonly open = model(false);
  readonly title = input('');
  readonly ariaLabel = input('Diálogo');
  readonly closeLabel = input('Fechar');

  protected readonly titleId = inject(UniqueIdService).generate('modal-title');

  private readonly modalElement = viewChild<ElementRef<HTMLElement>>('modalElement');
  private element: HTMLElement | null = null;
  private modal: BootstrapModalInstance | null = null;
  private modalIsActive = false;
  private destroying = false;

  private readonly onShow = (): void => {
    this.modalIsActive = true;
  };

  private readonly onHidden = (): void => {
    this.modalIsActive = false;

    if (this.open()) {
      this.open.set(false);
    }

    if (this.destroying) {
      this.disposeModal();
    }
  };

  private readonly hideAfterShown = (): void => {
    this.modal?.hide();
  };

  private readonly disposeAfterHidden = (): void => {
    this.disposeModal();
  };

  constructor() {
    afterNextRender(() => this.initializeModal());

    effect(() => {
      const shouldOpen = this.open();
      const modal = this.modal;

      if (!modal || this.destroying) {
        return;
      }

      if (shouldOpen) {
        modal.show();
      } else {
        modal.hide();
      }
    });

    inject(DestroyRef).onDestroy(() => this.destroyModal());
  }

  protected close(): void {
    this.open.set(false);
  }

  private initializeModal(): void {
    const element = this.modalElement()?.nativeElement;

    if (!element || this.destroying) {
      return;
    }

    this.element = element;
    this.modal = new Modal(element);
    element.addEventListener('show.bs.modal', this.onShow);
    element.addEventListener('hidden.bs.modal', this.onHidden);

    if (this.open()) {
      this.modal.show();
    }
  }

  private destroyModal(): void {
    this.destroying = true;

    const modal = this.modal;
    const element = this.element;

    if (!modal || !element) {
      return;
    }

    element.removeEventListener('show.bs.modal', this.onShow);
    element.removeEventListener('hidden.bs.modal', this.onHidden);

    if (!this.modalIsActive) {
      this.disposeModal();
      return;
    }

    element.addEventListener('hidden.bs.modal', this.disposeAfterHidden, { once: true });
    element.addEventListener('shown.bs.modal', this.hideAfterShown, { once: true });
    modal.hide();
  }

  private disposeModal(): void {
    this.element?.removeEventListener('show.bs.modal', this.onShow);
    this.element?.removeEventListener('hidden.bs.modal', this.onHidden);
    this.element?.removeEventListener('shown.bs.modal', this.hideAfterShown);
    this.element?.removeEventListener('hidden.bs.modal', this.disposeAfterHidden);

    this.modal?.dispose();
    this.modal = null;
    this.element = null;
    this.modalIsActive = false;
  }
}
