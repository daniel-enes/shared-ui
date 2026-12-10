import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UiPagination } from './pagination';
import type { UiPaginationLabels } from './pagination-labels.model';

@Component({
  imports: [UiPagination],
  template: `
    <ui-pagination
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [totalItems]="totalItems()"
      [pageSizeOptions]="pageSizeOptions()"
      [ariaLabel]="ariaLabel()"
      [labels]="labels()"
      (pageIndexChange)="onPageIndexChange($event)"
      (pageSizeChange)="onPageSizeChange($event)"
    />
  `,
})
class TestHostComponent {
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly totalItems = signal(95);
  readonly pageSizeOptions = signal<readonly number[]>([]);
  readonly ariaLabel = signal('Navegação de registros');
  readonly labels = signal<Partial<UiPaginationLabels>>({});
  readonly events = signal<string[]>([]);

  onPageIndexChange(pageIndex: number): void {
    this.events.update(events => [...events, `page:${pageIndex}`]);
    this.pageIndex.set(pageIndex);
  }

  onPageSizeChange(pageSize: number): void {
    this.events.update(events => [...events, `size:${pageSize}`]);
    this.pageSize.set(pageSize);
  }
}

describe('UiPagination', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  function createFixture(): ComponentFixture<TestHostComponent> {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    return fixture;
  }

  function pageButton(fixture: ComponentFixture<TestHostComponent>, page: number): HTMLButtonElement {
    return fixture.nativeElement.querySelector(
      `button[aria-label="Página ${page}"]`,
    ) as HTMLButtonElement;
  }

  function navigationButton(
    fixture: ComponentFixture<TestHostComponent>,
    label: string,
  ): HTMLButtonElement {
    return fixture.nativeElement.querySelector(
      `button[aria-label="${label}"]`,
    ) as HTMLButtonElement;
  }

  it('creates an accessible pagination navigation', () => {
    const fixture = createFixture();
    const nav: HTMLElement = fixture.nativeElement.querySelector('nav');
    const summary: HTMLElement = fixture.nativeElement.querySelector(
      '.ui-pagination__summary',
    );

    expect(nav).toBeTruthy();
    expect(nav.getAttribute('aria-label')).toBe('Navegação de registros');
    expect(summary.getAttribute('aria-live')).toBe('polite');
    expect(summary.getAttribute('aria-atomic')).toBe('true');
    expect(pageButton(fixture, 1)).toBeTruthy();
  });

  it('calculates and renders the page count from total items and page size', () => {
    const fixture = createFixture();
    const pageButtons = fixture.nativeElement.querySelectorAll(
      '.ui-pagination__number',
    );

    expect(pageButtons.length).toBe(4);
    expect(pageButton(fixture, 3)).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Exibindo 1-10 de 95 registros');
  });

  it('requests the next page and reflects the controlled value', () => {
    const fixture = createFixture();

    navigationButton(fixture, 'Próxima página').click();
    fixture.detectChanges();

    expect(fixture.componentInstance.events()).toEqual(['page:1']);
    expect(fixture.componentInstance.pageIndex()).toBe(1);
    expect(pageButton(fixture, 2).getAttribute('aria-current')).toBe('page');
    expect(fixture.nativeElement.textContent).toContain('Exibindo 11-20 de 95 registros');
  });

  it('requests the first and previous pages within the valid range', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageIndex.set(4);
    fixture.detectChanges();

    navigationButton(fixture, 'Página anterior').click();
    fixture.detectChanges();
    navigationButton(fixture, 'Primeira página').click();
    fixture.detectChanges();

    expect(fixture.componentInstance.events()).toEqual(['page:3', 'page:0']);
    expect(fixture.componentInstance.pageIndex()).toBe(0);
  });

  it('requests the last page and disables forward navigation there', () => {
    const fixture = createFixture();

    navigationButton(fixture, 'Última página').click();
    fixture.detectChanges();

    expect(fixture.componentInstance.events()).toEqual(['page:9']);
    expect(fixture.componentInstance.pageIndex()).toBe(9);
    expect(navigationButton(fixture, 'Próxima página').disabled).toBe(true);
    expect(navigationButton(fixture, 'Última página').disabled).toBe(true);
  });

  it('emits a page index when a numbered page is selected', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageIndex.set(4);
    fixture.detectChanges();

    pageButton(fixture, 6).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.events()).toEqual(['page:5']);
    expect(pageButton(fixture, 6).getAttribute('aria-current')).toBe('page');
  });

  it('does not request indexes outside the valid page range', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageIndex.set(100);
    fixture.detectChanges();

    expect(pageButton(fixture, 10).getAttribute('aria-current')).toBe('page');
    expect(navigationButton(fixture, 'Próxima página').disabled).toBe(true);

    pageButton(fixture, 1).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.events()).toEqual(['page:0']);
  });

  it('renders ellipses and a bounded number of page buttons for many pages', () => {
    const fixture = createFixture();
    fixture.componentInstance.totalItems.set(1_000_000);
    fixture.componentInstance.pageIndex.set(50_000);
    fixture.componentInstance.pageSize.set(1);
    fixture.detectChanges();

    const pageButtons = fixture.nativeElement.querySelectorAll(
      '.ui-pagination__number',
    );
    const ellipses = fixture.nativeElement.querySelectorAll(
      '.ui-pagination__ellipsis',
    );

    expect(pageButtons.length).toBeLessThanOrEqual(7);
    expect(ellipses.length).toBe(2);
    expect(pageButton(fixture, 50_001).getAttribute('aria-current')).toBe('page');
  });

  it('does not render ellipses when the page count fits the compact range', () => {
    const fixture = createFixture();
    fixture.componentInstance.totalItems.set(70);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.ui-pagination__ellipsis').length).toBe(0);
    expect(fixture.nativeElement.querySelectorAll('.ui-pagination__number').length).toBe(7);
  });

  it('emits the new page size and requests the first page when the size changes', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageIndex.set(4);
    fixture.componentInstance.pageSizeOptions.set([10, 20, 50]);
    fixture.detectChanges();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    select.value = '20';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.events()).toEqual(['size:20', 'page:0']);
    expect(fixture.componentInstance.pageSize()).toBe(20);
    expect(fixture.componentInstance.pageIndex()).toBe(0);
  });

  it('does not emit for the currently selected page size', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageSizeOptions.set([10, 20]);
    fixture.detectChanges();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    select.value = '10';
    select.dispatchEvent(new Event('change', { bubbles: true }));

    expect(fixture.componentInstance.events()).toEqual([]);
  });

  it('filters invalid page size options and retains the current size in the selector', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageSize.set(5);
    fixture.componentInstance.pageSizeOptions.set([20, 10, 10, 0, -2, 2.5]);
    fixture.detectChanges();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');

    expect(Array.from(select.options).map(option => Number(option.value))).toEqual([
      5,
      10,
      20,
    ]);
  });

  it('associates the page-size label with its native select control', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageSizeOptions.set([10, 25]);
    fixture.detectChanges();

    const label: HTMLLabelElement = fixture.nativeElement.querySelector(
      '.ui-pagination__size label',
    );
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');

    expect(label.htmlFor).toBe(select.id);
    expect(label.textContent).toContain('Itens por página');
  });

  it('shows an empty summary and disables navigation when there are no records', () => {
    const fixture = createFixture();
    fixture.componentInstance.totalItems.set(0);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nenhum registro');
    expect(fixture.nativeElement.querySelectorAll('.ui-pagination__number').length).toBe(0);

    for (const button of fixture.nativeElement.querySelectorAll('button')) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
    }

    expect(fixture.componentInstance.events()).toEqual([]);
  });

  it('shows the correct range when the total is smaller than the page size', () => {
    const fixture = createFixture();
    fixture.componentInstance.totalItems.set(3);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Exibindo 1-3 de 3 registros');
    expect(fixture.nativeElement.querySelectorAll('.ui-pagination__number').length).toBe(1);
    expect(navigationButton(fixture, 'Página anterior').disabled).toBe(true);
    expect(navigationButton(fixture, 'Próxima página').disabled).toBe(true);
  });

  it('normalizes invalid numeric inputs and clamps the displayed page', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageIndex.set(-3);
    fixture.componentInstance.pageSize.set(0);
    fixture.componentInstance.totalItems.set(-1);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nenhum registro');
    expect(fixture.nativeElement.querySelectorAll('.ui-pagination__number').length).toBe(0);
    expect(navigationButton(fixture, 'Primeira página').disabled).toBe(true);
  });

  it('uses configurable labels for the navigation, page, selector, and summary', () => {
    const fixture = createFixture();
    fixture.componentInstance.labels.set({
      firstPage: 'Go to beginning',
      page: 'Page {page}',
      itemsPerPage: 'Rows per page',
      rangeSummary: 'Rows {start}-{end}; total {total}',
    });
    fixture.componentInstance.pageSizeOptions.set([10, 25]);
    fixture.detectChanges();

    expect(navigationButton(fixture, 'Go to beginning')).toBeTruthy();
    expect(pageButton(fixture, 1).getAttribute('aria-label')).toBe('Page 1');
    expect(fixture.nativeElement.textContent).toContain('Rows 1-10; total 95');
    expect(fixture.nativeElement.textContent).toContain('Rows per page');
  });
});
