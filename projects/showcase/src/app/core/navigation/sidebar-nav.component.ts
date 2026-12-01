import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { toSignal } from '@angular/core/rxjs-interop';

import { NAV_ITEMS, type NavItem } from './nav-items';

@Component({
  selector: 'app-sidebar-nav',
  imports: [RouterLink, RouterLinkActive, TranslocoPipe],
  standalone: true,
  styleUrl: './sidebar-nav.component.scss',
  templateUrl: './sidebar-nav.component.html',
})
export class SidebarNavComponent {

  private readonly transloco = inject(TranslocoService);

  readonly navItems = NAV_ITEMS;

  readonly currentLang = toSignal(
    this.transloco.langChanges$,
    { initialValue: this.transloco.getActiveLang() }
  );

  isCollapsed = false;

  toggleCollapse(): void {

    this.isCollapsed = !this.isCollapsed;
  }

  toggleChildren(item: NavItem): void {

    item.children = item.children ? undefined : item.children;
  }

  getLabel(key: string): string {

    return this.transloco.translate(key);
  }

  linkFor(path: string): string {

    return `/${this.currentLang()}/docs/${path}`;
  }

}
