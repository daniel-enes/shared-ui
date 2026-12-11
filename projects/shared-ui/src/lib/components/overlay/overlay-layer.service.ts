import { inject, Injectable } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';

const ELEVATED_OVERLAY_Z_INDEX = '1080';

@Injectable({ providedIn: 'root' })
export class UiOverlayLayer {
  private readonly overlayContainer = inject(OverlayContainer);
  private activeOverlays = 0;
  private originalZIndex = '';
  private containerElement: HTMLElement | null = null;

  acquire(): () => void {
    const container = this.overlayContainer.getContainerElement();

    if (this.activeOverlays === 0) {
      this.containerElement = container;
      this.originalZIndex = container.style.zIndex;
      container.style.zIndex = ELEVATED_OVERLAY_Z_INDEX;
    }

    this.activeOverlays++;
    let released = false;

    return () => {
      if (released) {
        return;
      }

      released = true;
      this.activeOverlays--;

      if (this.activeOverlays === 0 && this.containerElement === container) {
        if (container.style.zIndex === ELEVATED_OVERLAY_Z_INDEX) {
          container.style.zIndex = this.originalZIndex;
        }
        this.containerElement = null;
      }
    };
  }
}
