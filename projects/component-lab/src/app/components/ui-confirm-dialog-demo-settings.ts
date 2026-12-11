import { computed, Injectable, signal } from '@angular/core';
import type { UiButtonVariant } from '@daniel-enes/shared-ui';

export type UiConfirmDialogDemoColor =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'light'
  | 'dark';

export type UiConfirmDialogDemoStyle = 'solid' | 'outline';

const VARIANTS: Record<
  UiConfirmDialogDemoColor,
  Record<UiConfirmDialogDemoStyle, UiButtonVariant>
> = {
  primary: { solid: 'primary', outline: 'outline-primary' },
  secondary: { solid: 'secondary', outline: 'outline-secondary' },
  success: { solid: 'success', outline: 'outline-success' },
  danger: { solid: 'danger', outline: 'outline-danger' },
  warning: { solid: 'warning', outline: 'outline-warning' },
  info: { solid: 'info', outline: 'outline-info' },
  light: { solid: 'light', outline: 'outline-light' },
  dark: { solid: 'dark', outline: 'outline-dark' },
};

@Injectable({ providedIn: 'root' })
export class UiConfirmDialogDemoSettings {
  readonly confirmColor = signal<UiConfirmDialogDemoColor>('primary');
  readonly confirmStyle = signal<UiConfirmDialogDemoStyle>('solid');
  readonly cancelColor = signal<UiConfirmDialogDemoColor>('secondary');
  readonly cancelStyle = signal<UiConfirmDialogDemoStyle>('outline');

  readonly confirmVariant = computed(
    () => VARIANTS[this.confirmColor()][this.confirmStyle()],
  );
  readonly cancelVariant = computed(
    () => VARIANTS[this.cancelColor()][this.cancelStyle()],
  );
}
