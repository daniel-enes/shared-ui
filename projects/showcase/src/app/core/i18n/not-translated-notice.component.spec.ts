import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoService } from '@jsverse/transloco';

import { NotTranslatedNoticeComponent } from './not-translated-notice.component';
import { showcaseTranslocoTestingModule } from '../../../../testing/transloco-testing';

@Component({
  standalone: true,
  template: '',
})
class TestDocsRouteComponent {}

describe('NotTranslatedNoticeComponent', () => {

  let component: NotTranslatedNoticeComponent;
  let fixture: ComponentFixture<NotTranslatedNoticeComponent>;
  let router: Router;
  let transloco: TranslocoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes([
          { path: '**', component: TestDocsRouteComponent },
        ]),
        NotTranslatedNoticeComponent,
        showcaseTranslocoTestingModule(),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    transloco = TestBed.inject(TranslocoService);
    await router.navigateByUrl('/en/docs/components/forms/form-input');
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

  it('should generate link to root when path is root', async () => {
    await router.navigateByUrl('/en');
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

  it('should render translated notice messages for the active language', () => {
    fixture.componentRef.setInput('availableLang', 'en');
    transloco.setActiveLang('pt-BR');

    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.not-translated-notice__message')?.textContent)
      .toContain('Esta página não está disponível em en ainda.');
    expect(compiled.querySelector('.not-translated-notice__link')?.textContent)
      .toContain('Ver versão disponível');
  });
});
