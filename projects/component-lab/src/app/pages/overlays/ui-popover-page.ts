import { Component, signal } from '@angular/core';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { UiButton, UiModal, UiPopover, UiTooltip } from '@daniel-enes/shared-ui';
import type { UiPopoverPosition } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-ui-popover-page',
  imports: [CdkScrollable, UiButton, UiModal, UiPopover, UiTooltip],
  templateUrl: './ui-popover-page.html',
  styleUrl: './ui-popover-page.scss',
})
export class UiPopoverPage {
  protected readonly positions: readonly UiPopoverPosition[] = ['top', 'bottom', 'left', 'right'];
  protected readonly controlledOpen = signal(false);
  protected readonly disabled = signal(false);
  protected readonly modalOpen = signal(false);
  protected readonly actionCount = signal(0);
}
