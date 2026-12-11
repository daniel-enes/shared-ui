import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import type { TemplateRef } from '@angular/core';
import type { UiPopoverContent } from './popover.model';

@Component({
  selector: 'ui-popover-panel',
  imports: [NgTemplateOutlet],
  templateUrl: './popover-panel.html',
  styleUrl: './popover-panel.scss',
})
export class UiPopoverPanel {
  readonly panelId = input.required<string>();
  readonly triggerId = input.required<string>();
  readonly content = input.required<UiPopoverContent>();

  protected readonly textContent = computed(() => {
    const content = this.content();
    return typeof content === 'string' ? content : null;
  });

  protected readonly templateContent = computed<TemplateRef<unknown> | null>(() => {
    const content = this.content();
    return typeof content === 'string' ? null : content;
  });
}
