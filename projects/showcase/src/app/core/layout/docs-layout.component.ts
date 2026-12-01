import { Component, inject } from '@angular/core';

import { RouterLink, RouterOutlet } from '@angular/router';

import { TranslocoService } from '@jsverse/transloco';
import { toSignal } from '@angular/core/rxjs-interop';

import { LangSyncService } from '../i18n/lang-sync.service';
import { ThemeToggleComponent } from '../theme/theme-toggle.component';
import { LangSwitchComponent } from '../i18n/lang-switch.component';
import { SidebarNavComponent } from '../navigation/sidebar-nav.component';
import { PageTocComponent } from '../navigation/page-toc.component';

@Component({
  selector: 'app-docs-layout',
  imports: [
    RouterLink,
    RouterOutlet,
    ThemeToggleComponent,
    LangSwitchComponent,
    SidebarNavComponent,
    PageTocComponent,
  ],
  standalone: true,
  styleUrl: './docs-layout.component.scss',
  templateUrl: './docs-layout.component.html',
})
export class DocsLayoutComponent {

  private readonly transloco = inject(TranslocoService);

  private readonly langSync = inject(LangSyncService);

  readonly currentLang = toSignal(
    this.transloco.langChanges$,
    { initialValue: this.transloco.getActiveLang() }
  );

  linkForHome(): string {

    return `/${this.currentLang()}/docs/getting-started/introduction`;
  }

}
