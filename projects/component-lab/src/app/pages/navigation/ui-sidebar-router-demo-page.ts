import { Component, signal } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import {
  UiButton,
  UiSidebar,
  UiSidebarFooter,
  UiSidebarGroup,
  UiSidebarGroupIcon,
  UiSidebarHeader,
  UiSidebarLink,
  UiSidebarNavigation,
} from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-ui-sidebar-router-demo-page',
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    UiButton,
    UiSidebar,
    UiSidebarFooter,
    UiSidebarGroup,
    UiSidebarGroupIcon,
    UiSidebarHeader,
    UiSidebarLink,
    UiSidebarNavigation,
  ],
  templateUrl: './ui-sidebar-router-demo-page.html',
  styleUrl: './ui-sidebar-router-demo-page.scss',
})
export class UiSidebarRouterDemoPage {
  protected readonly collapsed = signal(false);
  protected readonly mobileOpen = signal(false);
  protected readonly operationsExpanded = signal(true);
  protected readonly administrationExpanded = signal(true);
}
