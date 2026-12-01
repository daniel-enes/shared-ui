import { Location } from '@angular/common';
import { Component, Injectable } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { RouterTestingHarness, RouterTestingModule } from '@angular/router/testing';
import {
  provideTransloco,
  TranslocoLoader,
  TranslocoPipe,
  TranslocoService,
} from '@jsverse/transloco';
import { firstValueFrom, filter, of, take } from 'rxjs';

import { LangSyncService } from './lang-sync.service';
import { LangSwitchComponent } from './lang-switch.component';

@Component({
  standalone: true,
  imports: [TranslocoPipe],
  template: '<p>{{ "pageContent" | transloco }}</p>',
})
class TestDocumentationPageComponent {}

@Injectable()
class TestTranslocoLoader implements TranslocoLoader {

  getTranslation(lang: string) {

    return of({
      pageContent: lang === 'pt-BR' ? 'Documentação em português' : 'English documentation',
    });
  }

}

describe('Language switch integrated flow', () => {

  let router: Router;
  let transloco: TranslocoService;
  let location: Location;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes([
          {
            path: ':lang/docs/getting-started/introduction',
            component: TestDocumentationPageComponent,
          },
        ]),
        LangSwitchComponent,
      ],
      providers: [
        LangSyncService,
        provideTransloco({
          config: {
            availableLangs: ['en', 'pt-BR'],
            defaultLang: 'en',
            fallbackLang: 'en',
            reRenderOnLangChange: true,
            prodMode: true,
          },
          loader: TestTranslocoLoader,
        }),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    transloco = TestBed.inject(TranslocoService);
    location = TestBed.inject(Location);
    TestBed.inject(LangSyncService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.documentElement.lang = '';
  });

  it('switches language and restores it through real router history navigation', async () => {

    const harness = await RouterTestingHarness.create('/en/docs/getting-started/introduction');

    expect(router.url).toBe('/en/docs/getting-started/introduction');
    expect(harness.routeNativeElement?.textContent).toContain('English documentation');
    expect(transloco.getActiveLang()).toBe('en');
    expect(document.documentElement.lang).toBe('en');

    const fixture = TestBed.createComponent(LangSwitchComponent);
    fixture.detectChanges();

    const navigationToPortuguese = firstValueFrom(
      router.events.pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        take(1)
      )
    );
    const portugueseLanguageChange = firstValueFrom(
      transloco.langChanges$.pipe(
        filter((lang) => lang === 'pt-BR'),
        take(1)
      )
    );

    (fixture.nativeElement.querySelector('.lang-switch__trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    (fixture.nativeElement.querySelectorAll('.lang-switch__item')[1] as HTMLButtonElement).click();

    await Promise.all([navigationToPortuguese, portugueseLanguageChange]);
    fixture.detectChanges();

    expect(router.url).toBe('/pt-BR/docs/getting-started/introduction');
    expect(transloco.getActiveLang()).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(harness.routeNativeElement?.textContent).toContain('Documentação em português');

    const navigationBack = firstValueFrom(
      router.events.pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        take(1)
      )
    );
    const englishLanguageChange = firstValueFrom(
      transloco.langChanges$.pipe(
        filter((lang) => lang === 'en'),
        take(1)
      )
    );

    location.back();

    await Promise.all([navigationBack, englishLanguageChange]);
    harness.detectChanges();

    expect(router.url).toBe('/en/docs/getting-started/introduction');
    expect(transloco.getActiveLang()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(harness.routeNativeElement?.textContent).toContain('English documentation');

    fixture.destroy();
  });

});
