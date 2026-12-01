import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-introduction-page',
  imports: [RouterLink, TranslocoPipe],
  standalone: true,
  styleUrl: './introduction-page.scss',
  templateUrl: './introduction-page.html',
})
export class IntroductionPage {

  private readonly transloco = inject(TranslocoService);

  readonly currentLang = toSignal(
    this.transloco.langChanges$,
    { initialValue: this.transloco.getActiveLang() }
  );

}
