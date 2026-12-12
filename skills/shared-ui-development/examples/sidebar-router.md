# Sidebar with Angular Router

The consumer defines routes and route-active state. `UiSidebarLink` decorates
an anchor; `RouterLink` and `RouterLinkActive` perform navigation and active
route detection.

```ts
// app.routes.ts
import type { Routes } from '@angular/router';
import { AdminShell } from './admin-shell';
import { OverviewPage } from './overview-page';
import { RequestsPage } from './requests-page';

export const routes: Routes = [
  {
    path: 'admin',
    component: AdminShell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      { path: 'overview', component: OverviewPage },
      { path: 'requests', component: RequestsPage },
    ],
  },
];
```

```ts
// app.config.ts
import type { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes)],
};
```

```ts
import { Component, signal } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import {
  UiSidebar,
  UiSidebarGroup,
  UiSidebarHeader,
  UiSidebarLink,
  UiSidebarNavigation,
} from '@daniel-enes/shared-ui';

@Component({
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    UiSidebar,
    UiSidebarGroup,
    UiSidebarHeader,
    UiSidebarLink,
    UiSidebarNavigation,
  ],
  template: `
    <ui-sidebar
      [collapsed]="collapsed()"
      (collapsedChange)="collapsed.set($event)"
      [mobileOpen]="mobileOpen()"
      (mobileOpenChange)="mobileOpen.set($event)"
      ariaLabel="Admin navigation"
      collapseLabel="Collapse navigation"
      expandLabel="Expand navigation"
      closeLabel="Close navigation"
    >
      <div uiSidebarHeader>Administration</div>
      <nav uiSidebarNavigation aria-label="Admin sections">
        <a
          uiSidebarLink
          routerLink="overview"
          routerLinkActive="active"
          [routerLinkActiveOptions]="{ exact: true }"
          ariaCurrentWhenActive="page"
        >
          <span class="ui-sidebar-link-label">Overview</span>
        </a>
        <ui-sidebar-group
          label="Operations"
          [expanded]="operationsExpanded()"
          (expandedChange)="operationsExpanded.set($event)"
        >
          <a
            uiSidebarLink
            routerLink="requests"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            ariaCurrentWhenActive="page"
          >
            <span class="ui-sidebar-link-label">Requests</span>
          </a>
        </ui-sidebar-group>
      </nav>
    </ui-sidebar>

    <main aria-label="Admin content">
      <button type="button" (click)="mobileOpen.set(true)">
        Open navigation
      </button>
      <router-outlet />
    </main>
  `,
})
export class AdminShell {
  readonly collapsed = signal(false);
  readonly mobileOpen = signal(false);
  readonly operationsExpanded = signal(false);
}
```

Register consumer routes with `provideRouter(routes)`. These links are
relative to the active parent route. Supply both the sidebar's `ariaLabel`
and the projected navigation's `aria-label`. The consumer owns route guards,
permissions, and mobile-open controls.
