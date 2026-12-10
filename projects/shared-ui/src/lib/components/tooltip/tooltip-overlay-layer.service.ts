import { inject, Injectable } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';

const BOOTSTRAP_TOOLTIP_Z_INDEX = '1080';

@Injectable({ providedIn: 'root' })
export class UiTooltipOverlayLayer {
  private readonly overlayContainer = inject(OverlayContainer);
  private activeTooltips = 0;
  private originalZIndex: string | null = null;
  private containerElement: HTMLElement | null = null;

  acquire(): () => void {
    const container = this.overlayContainer.getContainerElement();

    if (this.activeTooltips === 0) {
      this.containerElement = container;
      this.originalZIndex = container.style.zIndex;
      container.style.zIndex = BOOTSTRAP_TOOLTIP_Z_INDEX;
    }

    this.activeTooltips++;
    let released = false;

    return () => {
      if (released) {
        return;
      }

      released = true;
      this.activeTooltips--;

      if (this.activeTooltips !== 0 || this.containerElement !== container) {
        return;
      }

      if (container.style.zIndex === BOOTSTRAP_TOOLTIP_Z_INDEX) {
        container.style.zIndex = this.originalZIndex ?? '';
      }

      this.containerElement = null;
      this.originalZIndex = null;
    };
  }
}
