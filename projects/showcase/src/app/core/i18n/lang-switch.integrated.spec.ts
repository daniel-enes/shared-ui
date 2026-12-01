import { TestBed } from '@angular/core/testing';
import { Router, NavigationEnd } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Subject } from 'rxjs';
import { TranslocoService, TranslocoModule } from '@jsverse/transloco';

import { LangSyncService } from './lang-sync.service';
import { LangSwitchComponent } from './lang-switch.component';

function createMockTransloco(): { transloco: any; langChanges$: Subject<string>; setActiveLangCalls: string[] } {

  const langChanges$ = new Subject<string>();
  const setActiveLangCalls: string[] = [];

  const transloco: any = {
    getActiveLang: () => 'en',
    setActiveLang: (lang: string) => {
      setActiveLangCalls.push(lang);
      langChanges$.next(lang);
    },
    langChanges$,
  };

  return { transloco, langChanges$, setActiveLangCalls };
}

describe('Language switch integrated flow', () => {

  let router: any;
  let transloco: any;
  let eventsSubject: Subject<any>;
  let setActiveLangCalls: string[];

  beforeEach(() => {
    eventsSubject = new Subject<any>();

    const mockTransloco = createMockTransloco();
    transloco = mockTransloco.transloco;
    setActiveLangCalls = mockTransloco.setActiveLangCalls;

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes([
          { path: ':lang', children: [] }
        ]),
        TranslocoModule
      ],
      providers: [
        LangSyncService,
        { provide: TranslocoService, useValue: transloco },
        { provide: Router, useValue: {
          url: '/en/docs/getting-started/introduction',
          navigated: true,
          events: eventsSubject.asObservable(),
          navigateByUrl: (target: string) => { /* no-op */ }
        } as any }
      ],
    });

    router = TestBed.inject(Router);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.documentElement.lang = '';
  });

  it('should switch language preserving route path', () => {
    const navigateCalls: string[] = [];
    router.navigateByUrl = (target: string) => { navigateCalls.push(target); };

    const fixture = TestBed.createComponent(LangSwitchComponent);
    const switchComponent = fixture.componentInstance;

    switchComponent.setLang('pt-BR');

    expect(navigateCalls).toContain('/pt-BR/docs/getting-started/introduction');
  });

  it('should sync transloco and document.lang after navigation to new language', () => {
    eventsSubject.next(new NavigationEnd(1, '/pt-BR/docs/getting-started/installation', '/pt-BR/docs/getting-started/installation'));

    expect(setActiveLangCalls).toContain('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('should sync on browser back/forward (popstate)', () => {
    router.url = '/pt-BR/docs/getting-started/configuration';

    window.dispatchEvent(new PopStateEvent('popstate'));

    expect(setActiveLangCalls).toContain('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('should ignore unsupported language', () => {
    eventsSubject.next(new NavigationEnd(1, '/fr/docs/getting-started/introduction', '/fr/docs/getting-started/introduction'));

    expect(setActiveLangCalls).not.toContain('fr');
    expect(document.documentElement.lang).toBe('');
  });
});
