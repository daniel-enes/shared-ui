import { Component, DestroyRef, inject, signal } from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  type IsActiveMatchOptions,
} from '@angular/router';

import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

import { NAV_ITEMS, type NavItem } from './nav-items';

const ACTIVE_LINK_MATCH_OPTIONS: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  matrixParams: 'ignored',
  fragment: 'ignored',
};

@Component({
  selector: 'app-sidebar-nav',
  imports: [RouterLink, RouterLinkActive, TranslocoPipe],
  standalone: true,
  styleUrl: './sidebar-nav.component.scss',
  templateUrl: './sidebar-nav.component.html',
})
export class SidebarNavComponent {

  private readonly destroyRef = inject(DestroyRef);

  private readonly router = inject(Router);

  private readonly transloco = inject(TranslocoService);

  readonly navItems = NAV_ITEMS;

  readonly expandedGroups = signal<Record<string, boolean>>({});

  readonly activeLinkMatchOptions = ACTIVE_LINK_MATCH_OPTIONS;

  readonly currentLang = toSignal(
    this.transloco.langChanges$,
    { initialValue: this.transloco.getActiveLang() }
  );

  isCollapsed = false;

  constructor() {

    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => this.expandActiveRouteGroups());

    this.transloco.langChanges$.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(() => this.expandActiveRouteGroups());

    if (this.router.navigated) {
      this.expandActiveRouteGroups();
    }
  }

  toggleCollapse(): void {

    this.isCollapsed = !this.isCollapsed;
  }

  isExpanded(item: NavItem): boolean {

    return item.children !== undefined && (this.expandedGroups()[item.label] ?? true);
  }

  toggleChildren(item: NavItem): void {

    if (!item.children) {
      return;
    }

    const expanded = this.isExpanded(item);
    this.expandedGroups.update(groups => ({
      ...groups,
      [item.label]: !expanded,
    }));
  }

  private expandActiveRouteGroups(): void {

    const activeGroups = this.findActiveRouteGroups(this.navItems);

    if (activeGroups.length === 0) {
      return;
    }

    this.expandedGroups.update(groups => {
      const expandedGroups = { ...groups };
      activeGroups.forEach(label => expandedGroups[label] = true);
      return expandedGroups;
    });
  }

  private findActiveRouteGroups(
    items: readonly NavItem[],
    ancestors: readonly string[] = []
  ): string[] {

    for (const item of items) {
      const itemAncestors = item.children ? [...ancestors, item.label] : ancestors;

      if (item.path && this.router.isActive(
        this.router.parseUrl(this.linkFor(item.path)),
        ACTIVE_LINK_MATCH_OPTIONS
      )) {
        return [...itemAncestors];
      }

      if (item.children) {
        const activeGroups = this.findActiveRouteGroups(item.children, itemAncestors);

        if (activeGroups.length > 0) {
          return activeGroups;
        }
      }
    }

    return [];
  }

  getLabel(key: string): string {

    return this.transloco.translate(key);
  }

  linkFor(path: string): string {

    return `/${this.currentLang()}/docs/${path}`;
  }

}
