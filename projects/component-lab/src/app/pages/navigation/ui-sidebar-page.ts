import { Component, computed, signal } from '@angular/core';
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
  selector: 'app-ui-sidebar-page',
  imports: [
    UiButton,
    UiSidebar,
    UiSidebarFooter,
    UiSidebarGroup,
    UiSidebarGroupIcon,
    UiSidebarHeader,
    UiSidebarLink,
    UiSidebarNavigation,
  ],
  templateUrl: './ui-sidebar-page.html',
  styleUrl: './ui-sidebar-page.scss',
})
export class UiSidebarPage {
  protected readonly collapsed = signal(false);
  protected readonly mobileOpen = signal(false);
  protected readonly expandedWidth = signal('18rem');
  protected readonly collapsedWidth = signal('4.5rem');
  protected readonly mobileBreakpoint = signal(992);
  protected readonly collapseLabel = signal('Recolher navegação');
  protected readonly expandLabel = signal('Expandir navegação');
  protected readonly closeLabel = signal('Fechar navegação');

  protected readonly projectsExpanded = signal(false);
  protected readonly usersExpanded = signal(false);
  protected readonly reportsExpanded = signal(false);
  protected readonly settingsExpanded = signal(false);

  protected readonly expandedWidths = ['16rem', '18rem', '20rem', '22rem'];
  protected readonly collapsedWidths = ['3.75rem', '4.5rem', '5rem', '5.5rem'];
  protected readonly expandedGroupCount = computed(
    () =>
      Number(this.projectsExpanded()) +
      Number(this.usersExpanded()) +
      Number(this.reportsExpanded()) +
      Number(this.settingsExpanded()),
  );

  protected setMobileBreakpoint(value: string): void {
    const breakpoint = Number(value);

    if (!Number.isFinite(breakpoint)) {
      throw new Error(`Unsupported mobile breakpoint: ${value}`);
    }

    this.mobileBreakpoint.set(breakpoint);
  }
}
