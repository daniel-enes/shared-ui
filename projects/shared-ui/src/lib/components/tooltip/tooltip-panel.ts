import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import type { TemplateRef } from '@angular/core';
import type { UiTooltipContent } from './tooltip.model';

@Component({
  selector: 'ui-tooltip-panel',
  imports: [NgTemplateOutlet],
  templateUrl: './tooltip-panel.html',
  styleUrl: './tooltip-panel.scss',
})
export class UiTooltipPanel {
  readonly tooltipId = input.required<string>();
  readonly content = input.required<UiTooltipContent>();

  protected readonly textContent = computed(() => {
    const content = this.content();
    return typeof content === 'string' ? content : null;
  });

  protected readonly templateContent = computed<TemplateRef<unknown> | null>(() => {
    const content = this.content();
    return typeof content === 'string' ? null : content;
  });
}
