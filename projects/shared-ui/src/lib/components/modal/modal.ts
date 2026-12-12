import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  OnInit,
  model,
  signal,
  viewChild,
} from '@angular/core';
import Modal from 'bootstrap/js/dist/modal.js';
import { UniqueIdService } from '../../forms/services/unique-id.service';
import type {
  UiModalBackdrop,
  UiModalFullscreen,
  UiModalSize,
} from './modal-options.model';

interface BootstrapModalInstance {
  show(): void;
  hide(): void;
  dispose(): void;
}

interface ModalConfiguration {
  backdrop: UiModalBackdrop;
  keyboard: boolean;
  animation: boolean;
}

@Component({
  selector: 'ui-modal',
  templateUrl: './modal.html',
  styleUrl: './modal.scss',
})
export class UiModal implements OnInit {
  readonly open = model(false);
  readonly title = input('');
  readonly ariaLabel = input('');
  readonly closeLabel = input.required<string>();
  readonly size = input<UiModalSize>();
  readonly centered = input(false);
  readonly scrollable = input(false);
  readonly fullscreen = input<UiModalFullscreen>(false);
  /** Changes while open take effect after it closes, for the next opening. */
  readonly backdrop = input<UiModalBackdrop>(true);
  /** Changes while open take effect after it closes, for the next opening. */
  readonly keyboard = input(true);
  /** Changes while open take effect after it closes, for the next opening. */
  readonly animation = input(true);

  protected readonly titleId = inject(UniqueIdService).generate('modal-title');
  protected readonly animationEnabled = signal(true);
  protected readonly hasTitle = computed(() => this.title().trim().length > 0);

  private readonly modalElement = viewChild<ElementRef<HTMLElement>>('modalElement');
  private element: HTMLElement | null = null;
  private modal: BootstrapModalInstance | null = null;
  private modalConfiguration: ModalConfiguration | null = null;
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
      return;
    }

    this.applyConfigurationIfClosed(this.readConfiguration());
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
        this.assertAccessibleName();
        modal.show();
      } else {
        modal.hide();
      }
    });

    effect(() => {
      const configuration = this.readConfiguration();

      if (!this.modal || this.destroying) {
        return;
      }

      this.applyConfigurationIfClosed(configuration);
    });

    inject(DestroyRef).onDestroy(() => this.destroyModal());
  }

  ngOnInit(): void {
    this.animationEnabled.set(this.animation());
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
    this.createModal(this.readConfiguration());

    if (this.open()) {
      this.assertAccessibleName();
      this.modal?.show();
    }
  }

  private assertAccessibleName(): void {
    if (!this.hasTitle() && !this.ariaLabel().trim()) {
      throw new Error(
        'UiModal requires a non-empty title or ariaLabel before it can be opened.',
      );
    }
  }

  private readConfiguration(): ModalConfiguration {
    return {
      backdrop: this.backdrop(),
      keyboard: this.keyboard(),
      animation: this.animation(),
    };
  }

  private applyConfigurationIfClosed(configuration: ModalConfiguration): void {
    if (
      !this.element ||
      this.modalIsActive ||
      this.open() ||
      this.destroying ||
      this.hasSameConfiguration(configuration)
    ) {
      return;
    }

    this.createModal(configuration);
  }

  private hasSameConfiguration(configuration: ModalConfiguration): boolean {
    const current = this.modalConfiguration;

    return (
      current !== null &&
      current.backdrop === configuration.backdrop &&
      current.keyboard === configuration.keyboard &&
      current.animation === configuration.animation
    );
  }

  private createModal(configuration: ModalConfiguration): void {
    if (!this.element) {
      return;
    }

    this.element.removeEventListener('show.bs.modal', this.onShow);
    this.element.removeEventListener('hidden.bs.modal', this.onHidden);
    this.modal?.dispose();

    this.modalConfiguration = configuration;
    this.element.classList.toggle('fade', configuration.animation);
    this.animationEnabled.set(configuration.animation);
    this.modal = new Modal(this.element, {
      backdrop: configuration.backdrop,
      keyboard: configuration.keyboard,
    });
    this.element.addEventListener('show.bs.modal', this.onShow);
    this.element.addEventListener('hidden.bs.modal', this.onHidden);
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
    this.modalConfiguration = null;
    this.element = null;
    this.modalIsActive = false;
  }
}
