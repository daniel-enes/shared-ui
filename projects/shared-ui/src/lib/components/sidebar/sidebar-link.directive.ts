import { Directive } from '@angular/core';

/** Wrap the visible link name in `.ui-sidebar-link-label` to keep it accessible when collapsed. */
@Directive({
  selector: '[uiSidebarLink]',
  standalone: true,
  host: {
    class: 'ui-sidebar-link',
  },
})
export class UiSidebarLink {}
