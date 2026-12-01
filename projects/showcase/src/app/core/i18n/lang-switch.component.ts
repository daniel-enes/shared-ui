import {
  Component,
  ElementRef,
  HostListener,
  inject,
  signal,
  ViewChild,
} from '@angular/core';

import { Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-lang-switch',
  imports: [TranslocoPipe],
  standalone: true,
  styleUrl: './lang-switch.component.scss',
  templateUrl: './lang-switch.component.html',
})
export class LangSwitchComponent {

  private readonly transloco = inject(TranslocoService);

  private readonly router = inject(Router);

  private readonly elementRef = inject(ElementRef<HTMLElement>);

  @ViewChild('trigger')
  private trigger!: ElementRef<HTMLButtonElement>;

  readonly langs = ['en', 'pt-BR'];

  readonly activeLang = toSignal(
    this.transloco.langChanges$,
    { initialValue: this.transloco.getActiveLang() }
  );

  readonly isOpen = signal(false);

  setLang(lang: string): void {

    const currentUrl = this.router.url;

    const pathWithoutLang = currentUrl.replace(/^\/[a-z]{2}(?:-[A-Z]{2})?/, '') || '/';

    this.router.navigateByUrl(`/${lang}${pathWithoutLang}`);

    this.isOpen.set(false);
    this.trigger.nativeElement.focus();
  }

  toggleMenu(): void {

    this.isOpen.update((value) => !value);
  }

  @HostListener('document:click', ['$event'])
  closeOnOutsideClick(event: Event): void {

    if (this.isOpen() && !event.composedPath().includes(this.elementRef.nativeElement)) {
      this.isOpen.set(false);
    }
  }

  @HostListener('keydown.escape', ['$event'])
  closeOnEscape(event: Event): void {

    if (!this.isOpen() || !(event instanceof KeyboardEvent)) {
      return;
    }

    event.preventDefault();
    this.isOpen.set(false);
    this.trigger.nativeElement.focus();
  }

  getLabel(lang: string): string {

    const labels: Record<string, string> = {
      en: 'English',
      'pt-BR': 'Portugu\u00eas',
    };

    return labels[lang] ?? lang;
  }

}
