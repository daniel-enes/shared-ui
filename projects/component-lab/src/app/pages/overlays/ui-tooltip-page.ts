import { Component, signal } from '@angular/core';
import { UiButton, UiButtonLink, UiModal, UiTooltip } from '@daniel-enes/shared-ui';
import type { UiTooltipPosition } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-ui-tooltip-page',
  imports: [UiTooltip, UiButton, UiButtonLink, UiModal],
  templateUrl: './ui-tooltip-page.html',
  styleUrl: './ui-tooltip-page.scss',
})
export class UiTooltipPage {
  protected readonly position = signal<UiTooltipPosition>('top');
  protected readonly showDelay = signal(300);
  protected readonly hideDelay = signal(100);
  protected readonly disabled = signal(false);
  protected readonly modalOpen = signal(false);
  protected readonly positions: readonly UiTooltipPosition[] = [
    'top',
    'bottom',
    'left',
    'right',
  ];
  protected readonly delays = [0, 300, 600];

  protected setPosition(event: Event): void {
    if (!(event.currentTarget instanceof HTMLSelectElement)) {
      return;
    }

    const position = event.currentTarget.value;
    const selectedPosition = this.positions.find(candidate => candidate === position);
    if (selectedPosition) {
      this.position.set(selectedPosition);
    }
  }

  protected setShowDelay(event: Event): void {
    const delay = this.readSelectedDelay(event);
    if (delay !== null) {
      this.showDelay.set(delay);
    }
  }

  protected setHideDelay(event: Event): void {
    const delay = this.readSelectedDelay(event);
    if (delay !== null) {
      this.hideDelay.set(delay);
    }
  }

  protected setDisabled(event: Event): void {
    if (event.currentTarget instanceof HTMLInputElement) {
      this.disabled.set(event.currentTarget.checked);
    }
  }

  private readSelectedDelay(event: Event): number | null {
    if (!(event.currentTarget instanceof HTMLSelectElement)) {
      return null;
    }

    const delay = Number(event.currentTarget.value);
    return this.delays.includes(delay) ? delay : null;
  }
}
