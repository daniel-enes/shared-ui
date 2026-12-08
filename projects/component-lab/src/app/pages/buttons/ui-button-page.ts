import { Component, signal } from '@angular/core';
import { UiButton, type UiButtonVariant } from 'shared-ui';

@Component({
  selector: 'app-ui-button-page',
  imports: [UiButton],
  templateUrl: './ui-button-page.html',
})
export class UiButtonPage {
  protected readonly variants: UiButtonVariant[] = [
    'primary',
    'secondary',
    'success',
    'danger',
    'outline-primary',
    'outline-secondary',
  ];

  protected readonly clicks = signal(0);
  protected readonly loading = signal(false);

  protected recordClick(): void {
    this.clicks.update(count => count + 1);
  }

  protected simulateAsyncAction(): void {
    if (this.loading()) {
      return;
    }

    this.loading.set(true);
    setTimeout(() => {
      this.loading.set(false);
      this.recordClick();
    }, 1200);
  }
}
