import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { Subject } from 'rxjs';

import { SidebarNavComponent } from './sidebar-nav.component';

describe('SidebarNavComponent', () => {

  let component: SidebarNavComponent;
  let fixture: ComponentFixture<SidebarNavComponent>;
  let transloco: any;
  let langChanges$: Subject<string>;
  let translateCalls: string[];

  beforeEach(() => {
    langChanges$ = new Subject<string>();
    translateCalls = [];

    transloco = {
      getActiveLang: () => 'en',
      langChanges$,
      translate: (key: string) => {
        translateCalls.push(key);
        return key;
      },
    };

    TestBed.configureTestingModule({
      imports: [SidebarNavComponent],
      providers: [
        { provide: TranslocoService, useValue: transloco },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'en' } } } },
      ],
    });

    fixture = TestBed.createComponent(SidebarNavComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize currentLang from transloco', () => {
    expect(component.currentLang()).toBe('en');
  });

  it('should update currentLang when langChanges$ emits', () => {
    langChanges$.next('pt-BR');
    fixture.detectChanges();

    expect(component.currentLang()).toBe('pt-BR');
  });

  it('should generate links with current language', () => {
    expect(component.linkFor('getting-started/introduction')).toBe('/en/docs/getting-started/introduction');

    langChanges$.next('pt-BR');
    fixture.detectChanges();

    expect(component.linkFor('getting-started/introduction')).toBe('/pt-BR/docs/getting-started/introduction');
  });

  it('should translate nav item labels', () => {
    const label = component.getLabel('nav.introduction');

    expect(label).toBe('nav.introduction');
    expect(translateCalls).toContain('nav.introduction');
  });

  it('should keep sidebar language after route change (simulated)', () => {
    expect(component.linkFor('components/forms/form-input')).toBe('/en/docs/components/forms/form-input');

    langChanges$.next('pt-BR');
    fixture.detectChanges();

    expect(component.linkFor('components/forms/form-input')).toBe('/pt-BR/docs/components/forms/form-input');
    expect(component.linkFor('getting-started/installation')).toBe('/pt-BR/docs/getting-started/installation');
  });
});
