import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { ThemeService } from 'shared-ui';
import type { ThemePreference } from 'shared-ui';

const NEXT_THEME: Record<ThemePreference, ThemePreference> = {
  system: 'light',
  light: 'dark',
  dark: 'system',
};

@Component({
  selector: 'app-theme-toggle',
  imports: [],
  standalone: true,
  styleUrl: './theme-toggle.component.scss',
  templateUrl: './theme-toggle.component.html',
})
export class ThemeToggleComponent {
  private readonly themeService = inject(ThemeService);
  private readonly transloco = inject(TranslocoService);
  private readonly activeLang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  readonly selectedTheme = this.themeService.selectedTheme;
  readonly effectiveTheme = this.themeService.effectiveTheme;
  readonly selectedThemeLabel = computed(() => {
    this.activeLang();
    return this.transloco.translate(
      `common.themeModes.${this.selectedTheme()}`,
    );
  });
  readonly toggleLabel = computed(() => {
    this.activeLang();

    const selected = this.selectedTheme();
    const effective = this.effectiveTheme();

    return this.transloco.translate('common.themeToggleLabel', {
      selected: this.transloco.translate(`common.themeModes.${selected}`),
      effective: this.transloco.translate(`common.themeModes.${effective}`),
      next: this.transloco.translate(
        `common.themeModes.${NEXT_THEME[selected]}`,
      ),
    });
  });

  toggleTheme(): void {
    this.themeService.setTheme(NEXT_THEME[this.selectedTheme()]);
  }
}
