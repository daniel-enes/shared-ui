import { TestBed } from '@angular/core/testing';
import { Router, NavigationEnd } from '@angular/router';
import { Subject } from 'rxjs';

import { LangSyncService } from './lang-sync.service';
import { TranslocoService } from '@jsverse/transloco';

function createMockRouter(url: string, navigated: boolean): { router: any; eventsSubject: Subject<any> } {

  const eventsSubject = new Subject<any>();

  const router: any = {
    url,
    navigated,
    events: eventsSubject,
  };

  return { router, eventsSubject };
}

function createMockTransloco(activeLang: string): { transloco: any; setActiveLangCalls: string[] } {

  const setActiveLangCalls: string[] = [];

  const transloco: any = {
    getActiveLang: () => activeLang,
    setActiveLang: (lang: string) => {
      setActiveLangCalls.push(lang);
    },
    langChanges$: new Subject<string>(),
  };

  return { transloco, setActiveLangCalls };
}

function createService(url: string, navigated: boolean, activeLang: string): { service: LangSyncService; router: any; eventsSubject: Subject<any>; transloco: any; setActiveLangCalls: string[] } {

  const { router, eventsSubject } = createMockRouter(url, navigated);
  const { transloco, setActiveLangCalls } = createMockTransloco(activeLang);

  TestBed.configureTestingModule({
    providers: [
      { provide: Router, useValue: router },
      { provide: TranslocoService, useValue: transloco },
      LangSyncService,
    ],
  });

  const service = TestBed.inject(LangSyncService);

  return { service, router, eventsSubject, transloco, setActiveLangCalls };
}

describe('LangSyncService', () => {

  afterEach(() => {
    TestBed.resetTestingModule();
    document.documentElement.lang = '';
  });

  it('should be created', () => {
    const result = createService('/en/docs/getting-started/introduction', true, 'en');
    expect(result.service).toBeTruthy();
  });

  it('should sync lang on initial navigation when router is already navigated', () => {
    const result = createService('/pt-BR/docs/getting-started/introduction', true, 'en');

    expect(result.setActiveLangCalls).toContain('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('should sync lang after NavigationEnd event', () => {
    const result = createService('/en/docs/getting-started/introduction', true, 'en');

    result.eventsSubject.next(new NavigationEnd(1, '/pt-BR/docs/components/forms/form-input', '/pt-BR/docs/components/forms/form-input'));

    expect(result.setActiveLangCalls).toContain('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('should not change lang when already matches URL', () => {
    const result = createService('/en/docs/getting-started/introduction', true, 'en');

    result.eventsSubject.next(new NavigationEnd(1, '/en/docs/getting-started/introduction', '/en/docs/getting-started/introduction'));

    expect(result.setActiveLangCalls).not.toContain('en');
  });

  it('should ignore unsupported language in URL', () => {
    const result = createService('/fr/docs/getting-started/introduction', true, 'en');

    result.eventsSubject.next(new NavigationEnd(1, '/fr/docs/getting-started/introduction', '/fr/docs/getting-started/introduction'));

    expect(result.setActiveLangCalls).not.toContain('fr');
    expect(document.documentElement.lang).toBe('');
  });

  it('should ignore URL without lang segment', () => {
    const result = createService('/docs/getting-started/introduction', true, 'en');

    result.eventsSubject.next(new NavigationEnd(1, '/docs/getting-started/introduction', '/docs/getting-started/introduction'));

    expect(result.setActiveLangCalls.length).toBe(0);
  });

  it('should update document.documentElement.lang', () => {
    const result = createService('/en/docs/getting-started/introduction', true, 'en');

    result.eventsSubject.next(new NavigationEnd(1, '/pt-BR/docs/getting-started/installation', '/pt-BR/docs/getting-started/installation'));

    expect(document.documentElement.lang).toBe('pt-BR');
  });

  it('should handle popstate event', () => {
    const result = createService('/en/docs/getting-started/introduction', true, 'en');

    result.router.url = '/pt-BR/docs/getting-started/configuration';
    window.dispatchEvent(new PopStateEvent('popstate'));

    expect(result.setActiveLangCalls).toContain('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
  });
});
