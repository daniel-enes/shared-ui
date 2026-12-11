import { Component, signal } from '@angular/core';
import { UiButton, UiModal } from '@daniel-enes/shared-ui';
import type {
  UiModalBackdrop,
  UiModalFullscreen,
  UiModalSize,
} from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-ui-modal-page',
  imports: [UiButton, UiModal],
  templateUrl: './ui-modal-page.html',
})
export class UiModalPage {
  protected readonly basicOpen = signal(false);

  protected readonly sizeOpen = signal(false);
  protected readonly selectedSize = signal<UiModalSize | undefined>(undefined);
  protected readonly sizeOptions: ReadonlyArray<{
    label: string;
    value: UiModalSize | undefined;
  }> = [
    { label: 'Padrão', value: undefined },
    { label: 'Small', value: 'sm' },
    { label: 'Large', value: 'lg' },
    { label: 'Extra large', value: 'xl' },
  ];

  protected readonly layoutOpen = signal(false);
  protected readonly centered = signal(false);
  protected readonly scrollable = signal(false);
  protected readonly scrollContent = Array.from(
    { length: 12 },
    (_, index) => `Conteúdo ${index + 1}: texto para observar a rolagem interna do modal.`,
  );

  protected readonly fullscreenOpen = signal(false);
  protected readonly fullscreen = signal<UiModalFullscreen>(false);
  protected readonly fullscreenOptions: ReadonlyArray<{
    label: string;
    value: UiModalFullscreen;
  }> = [
    { label: 'Desativado', value: false },
    { label: 'Todos os breakpoints', value: true },
    { label: 'Abaixo de sm', value: 'sm-down' },
    { label: 'Abaixo de md', value: 'md-down' },
    { label: 'Abaixo de lg', value: 'lg-down' },
    { label: 'Abaixo de xl', value: 'xl-down' },
    { label: 'Abaixo de xxl', value: 'xxl-down' },
  ];

  protected readonly behaviorOpen = signal(false);
  protected readonly backdrop = signal<UiModalBackdrop>(true);
  protected readonly backdropOptions: ReadonlyArray<{
    label: string;
    value: UiModalBackdrop;
  }> = [
    { label: 'Backdrop habilitado', value: true },
    { label: 'Sem backdrop', value: false },
    { label: 'Backdrop estático', value: 'static' },
  ];
  protected readonly keyboard = signal(true);

  protected readonly animationOpen = signal(false);
  protected readonly animation = signal(true);

  protected openSize(size: UiModalSize | undefined): void {
    this.selectedSize.set(size);
    this.sizeOpen.set(true);
  }

  protected openFullscreen(mode: UiModalFullscreen): void {
    this.fullscreen.set(mode);
    this.fullscreenOpen.set(true);
  }
}
