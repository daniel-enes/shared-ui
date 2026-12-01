import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';

import { LangSwitchComponent } from './lang-switch.component';
import { showcaseTranslocoTestingModule } from '../../../../testing/transloco-testing';

function createMockRouter(url: string): { router: any; navigateByUrlCalls: string[] } {

  const navigateByUrlCalls: string[] = [];

  const router: any = {
    url,
    navigateByUrl: (target: string) => {
      navigateByUrlCalls.push(target);
    },
  };

  return { router, navigateByUrlCalls };
}

describe('LangSwitchComponent', () => {

  let component: LangSwitchComponent;
  let fixture: ComponentFixture<LangSwitchComponent>;
  let router: any;
  let transloco: TranslocoService;
  let navigateByUrlCalls: string[];

  beforeEach(async () => {

    const mockRouter = createMockRouter('/en/docs/getting-started/introduction');
    router = mockRouter.router;
    navigateByUrlCalls = mockRouter.navigateByUrlCalls;

    await TestBed.configureTestingModule({
      imports: [LangSwitchComponent, showcaseTranslocoTestingModule()],
      providers: [
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    transloco = TestBed.inject(TranslocoService);
    fixture = TestBed.createComponent(LangSwitchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize activeLang from transloco', () => {
    expect(component.activeLang()).toBe('en');
  });

  it('should update activeLang when Transloco changes language', () => {
    transloco.setActiveLang('pt-BR');
    fixture.detectChanges();

    expect(component.activeLang()).toBe('pt-BR');
  });

  it('should navigate to same path in new language when setLang is called', () => {
    component.setLang('pt-BR');

    expect(navigateByUrlCalls).toContain('/pt-BR/docs/getting-started/introduction');
  });

  it('should navigate to root when current path is root', () => {
    router.url = '/en';

    component.setLang('pt-BR');

    expect(navigateByUrlCalls).toContain('/pt-BR/');
  });

  it('should close menu when setLang is called', () => {
    component['isOpen'].set(true);
    component.setLang('pt-BR');

    expect(component['isOpen']()).toBe(false);
  });

  it('should return label for each language', () => {
    expect(component.getLabel('en')).toBe('English');
    expect(component.getLabel('pt-BR')).toBe('Portugu\u00eas');
  });
});
