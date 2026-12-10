import { Directive } from '@angular/core';

@Directive({
  selector: '[uiSidebarHeader]',
  standalone: true,
})
export class UiSidebarHeader {}

@Directive({
  selector: '[uiSidebarNavigation]',
  standalone: true,
})
export class UiSidebarNavigation {}

@Directive({
  selector: '[uiSidebarFooter]',
  standalone: true,
})
export class UiSidebarFooter {}
