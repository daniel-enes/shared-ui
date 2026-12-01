import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, ActivatedRoute } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';

import { NotTranslatedNoticeComponent } from './not-translated-notice.component';

function createMockRouter(url: string): { router: any } {

  const router: any = {
    url,
  };

  return { router };
}

function createMockTransloco(): { transloco: any } {

  const transloco: any = {
    getActiveLang: () => 'en',
    config: { reRenderOnLangChange: true },
    translate: (key: string, params?: any) => {
      if (key === 'common.notAvailable') {
        return `This page is not available in ${params?.lang || 'en'} yet.`;
      }
      if (key === 'common.viewAvailableVersion') {
        return 'View available version';
      }
      return key;
    },
  };

  return { transloco };
}

describe('NotTranslatedNoticeComponent', () => {

  let component: NotTranslatedNoticeComponent;
  let fixture: ComponentFixture<NotTranslatedNoticeComponent>;
  let router: any;

  beforeEach(() => {
    const mockRouter = createMockRouter('/en/docs/components/forms/form-input');
    router = mockRouter.router;

    const mockTransloco = createMockTransloco();

    TestBed.configureTestingModule({
      imports: [NotTranslatedNoticeComponent],
      providers: [
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => 'en' } } } },
        { provide: TranslocoService, useValue: mockTransloco.transloco },
      ],
    });

    fixture = TestBed.createComponent(NotTranslatedNoticeComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should generate link preserving current path', () => {
    fixture.componentRef.setInput('availableLang', 'pt-BR');

    const link = component.linkForAvailableLang();

    expect(link).toBe('/pt-BR/docs/components/forms/form-input');
  });

  it('should generate link to root when path is root', () => {
    router.url = '/en';
    fixture.componentRef.setInput('availableLang', 'pt-BR');

    const link = component.linkForAvailableLang();

    expect(link).toBe('/pt-BR/');
  });

  it('should use availableLangLabel when provided', () => {
    fixture.componentRef.setInput('availableLang', 'pt-BR');
    fixture.componentRef.setInput('availableLangLabel', 'Portugu\u00eas');

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const message = compiled.querySelector('.not-translated-notice__message');

    expect(message?.textContent).toContain('Portugu\u00eas');
  });

  it('should fall back to availableLang code when label not provided', () => {
    fixture.componentRef.setInput('availableLang', 'pt-BR');

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const message = compiled.querySelector('.not-translated-notice__message');

    expect(message?.textContent).toContain('pt-BR');
  });

  it('should render view available version link', () => {
    fixture.componentRef.setInput('availableLang', 'pt-BR');

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const link = compiled.querySelector('.not-translated-notice__link');

    expect(link).toBeTruthy();
    expect(link?.textContent).toContain('View available version');
  });
});
