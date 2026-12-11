import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { UiButton } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-home-page',
  imports: [UiButton],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  private readonly router = inject(Router);

  protected openButtons(): void {
    void this.router.navigate(['/buttons/ui-button']);
  }
}
