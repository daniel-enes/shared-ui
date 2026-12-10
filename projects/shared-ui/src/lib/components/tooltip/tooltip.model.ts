import type { TemplateRef } from '@angular/core';

export type UiTooltipPosition = 'top' | 'bottom' | 'left' | 'right';

export type UiTooltipContent = string | TemplateRef<unknown>;
