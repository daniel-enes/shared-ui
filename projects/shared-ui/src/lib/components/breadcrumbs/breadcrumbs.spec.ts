import { Component, signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import type { BreadcrumbItem } from './breadcrumb-item.model';
import { UiBreadcrumbs } from './breadcrumbs';

@Component({
  standalone: true,
  imports: [UiBreadcrumbs],
  template: `
    <ui-breadcrumbs
      [items]="items()"
      [separator]="separator()"
      ariaLabel="Breadcrumb test"
    />
  `,
})
class TestHostComponent {
  readonly items = signal<readonly BreadcrumbItem[]>([
    { kind: 'router', label: 'Início', routerLink: '/' },
    { kind: 'text', label: 'Página atual', current: true },
  ]);
  readonly separator = signal('/');
}

describe('UiBreadcrumbs', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
  });

  function createFixture() {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    return { fixture, host: fixture.componentInstance };
  }

  it('creates the component with a navigation landmark', () => {
    const { fixture } = createFixture();

    expect(fixture.nativeElement.querySelector('ui-breadcrumbs nav')).toBeTruthy();

    fixture.destroy();
  });

  it('renders breadcrumb labels in their input order', () => {
    const { fixture } = createFixture();
    const labels = Array.from(
      fixture.nativeElement.querySelectorAll(
        'ui-breadcrumbs ol > li > a, ui-breadcrumbs ol > li > .ui-breadcrumbs__text',
      ),
      (element: Element) => element.textContent?.trim(),
    );

    expect(labels).toEqual(['Início', 'Página atual']);

    fixture.destroy();
  });

  it('renders conventional href destinations', () => {
    const { fixture, host } = createFixture();
    host.items.set([
      { kind: 'href', label: 'Documentação', href: 'https://example.com/docs' },
    ]);
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('https://example.com/docs');

    fixture.destroy();
  });

  it('renders RouterLink destinations', () => {
    const { fixture, host } = createFixture();
    host.items.set([
      { kind: 'router', label: 'Usuário', routerLink: ['/users', 42] },
    ]);
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/users/42');

    fixture.destroy();
  });

  it('renders the explicitly current text item without a link', () => {
    const { fixture, host } = createFixture();
    host.items.set([{ kind: 'text', label: 'Detalhes', current: true }]);
    fixture.detectChanges();

    const item = fixture.nativeElement.querySelector('ol > li') as HTMLElement;
    expect(item.querySelector('a')).toBeNull();
    expect(item.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe(
      'Detalhes',
    );

    fixture.destroy();
  });

  it('renders text items without destinations as non-current text', () => {
    const { fixture, host } = createFixture();
    host.items.set([{ kind: 'text', label: 'Seção sem destino' }]);
    fixture.detectChanges();

    const item = fixture.nativeElement.querySelector('ol > li') as HTMLElement;
    expect(item.querySelector('a')).toBeNull();
    expect(item.querySelector('.ui-breadcrumbs__text')?.textContent?.trim()).toBe(
      'Seção sem destino',
    );
    expect(item.querySelector('[aria-current]')).toBeNull();

    fixture.destroy();
  });

  it('uses the required accessible name on the navigation landmark', () => {
    const { fixture } = createFixture();

    expect(
      fixture.nativeElement.querySelector('nav')?.getAttribute('aria-label'),
    ).toBe('Breadcrumb test');

    fixture.destroy();
  });

  it('hides separators from the accessibility tree', () => {
    const { fixture } = createFixture();
    const separator = fixture.nativeElement.querySelector(
      '.ui-breadcrumbs__separator',
    ) as HTMLElement;

    expect(separator.textContent?.trim()).toBe('/');
    expect(separator.getAttribute('aria-hidden')).toBe('true');

    fixture.destroy();
  });

  it('updates items and separator when their inputs change', () => {
    const { fixture, host } = createFixture();
    host.items.set([
      { kind: 'href', label: 'Administração', href: '/admin' },
      { kind: 'text', label: 'Usuários', current: true },
    ]);
    host.separator.set('›');
    fixture.detectChanges();

    const labels = Array.from(
      fixture.nativeElement.querySelectorAll(
        'ui-breadcrumbs ol > li > a, ui-breadcrumbs ol > li > .ui-breadcrumbs__text',
      ),
      (element: Element) => element.textContent?.trim(),
    );
    const separators = Array.from(
      fixture.nativeElement.querySelectorAll('.ui-breadcrumbs__separator'),
      (element: Element) => element.textContent?.trim(),
    );

    expect(labels).toEqual(['Administração', 'Usuários']);
    expect(separators).toEqual(['›']);

    fixture.destroy();
  });

  it('preserves all levels and long labels', () => {
    const { fixture, host } = createFixture();
    const items: BreadcrumbItem[] = Array.from(
      { length: 12 },
      (_, index): BreadcrumbItem => ({
        kind: 'text',
        label:
          index === 5
            ? 'Uma seção com um rótulo longo que deve permanecer completo'
            : `Nível ${index + 1}`,
        current: index === 11,
      }),
    );
    host.items.set(items);
    fixture.detectChanges();

    const renderedLabels = Array.from(
      fixture.nativeElement.querySelectorAll('.ui-breadcrumbs__text'),
      (element: Element) => element.textContent?.trim(),
    );

    expect(renderedLabels).toHaveLength(12);
    expect(renderedLabels[5]).toBe(
      'Uma seção com um rótulo longo que deve permanecer completo',
    );

    fixture.destroy();
  });
});
