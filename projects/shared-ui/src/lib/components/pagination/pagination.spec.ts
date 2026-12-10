import { Component, computed, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type {
  UiPaginationControlTemplates,
  UiPaginationLabels,
} from './pagination.model';
import { UiPagination } from './pagination';
import type { TemplateRef } from '@angular/core';

const TEST_LABELS: UiPaginationLabels = {
  pageLabel: page => `Page ${page}`,
  firstPage: { ariaLabel: 'First page', text: 'First', tooltip: 'Go to first' },
  previousPage: { ariaLabel: 'Previous page', text: 'Previous' },
  nextPage: { ariaLabel: 'Next page', text: 'Next' },
  lastPage: { ariaLabel: 'Last page', text: 'Last' },
};

@Component({
  imports: [UiPagination],
  template: `
    <ui-pagination
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [totalItems]="totalItems()"
      [maxVisiblePages]="maxVisiblePages()"
      ariaLabel="Records pagination"
      [labels]="labels()"
      [controlPresentation]="presentation()"
      [disabled]="disabled()"
      [loading]="loading()"
      (pageIndexChange)="onPageIndexChange($event)"
    />
  `,
})
class TestHostComponent {
  readonly pageIndex = signal(0);
  readonly pageSize = signal(1);
  readonly totalItems = signal(20);
  readonly maxVisiblePages = signal(7);
  readonly labels = signal(TEST_LABELS);
  readonly presentation = signal<'text' | 'icon' | 'custom'>('text');
  readonly disabled = signal(false);
  readonly loading = signal(false);
  readonly changes = signal<number[]>([]);

  onPageIndexChange(pageIndex: number): void {
    this.changes.update(changes => [...changes, pageIndex]);
    this.pageIndex.set(pageIndex);
  }
}

@Component({
  imports: [UiPagination],
  template: `
    <ng-template #firstControl><span>Start over</span></ng-template>
    <ui-pagination
      [pageIndex]="1"
      [pageSize]="1"
      [totalItems]="20"
      ariaLabel="Custom pagination"
      [labels]="labels"
      controlPresentation="custom"
      [controlTemplates]="controlTemplates()"
    />
  `,
})
class CustomTemplateHostComponent {
  readonly labels = TEST_LABELS;
  private readonly firstControl = viewChild<TemplateRef<unknown>>('firstControl');
  readonly controlTemplates = computed<UiPaginationControlTemplates>(() => {
    const firstPage = this.firstControl();
    return firstPage ? { firstPage } : {};
  });
}

describe('UiPagination', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent, CustomTemplateHostComponent],
    }).compileComponents();
  });

  function createFixture(): ComponentFixture<TestHostComponent> {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    return fixture;
  }

  function pageNumbers(fixture: ComponentFixture<TestHostComponent>): number[] {
    const buttons = fixture.nativeElement.querySelectorAll(
      '.ui-pagination__number',
    ) as NodeListOf<HTMLButtonElement>;
    return Array.from(buttons, button => Number(button.textContent?.trim()));
  }

  function pageNumberButton(
    fixture: ComponentFixture<TestHostComponent>,
    pageNumber: number,
  ): HTMLButtonElement {
    const buttons = fixture.nativeElement.querySelectorAll(
      '.ui-pagination__number',
    ) as NodeListOf<HTMLButtonElement>;

    return Array.from(buttons).find(
      button => Number(button.textContent?.trim()) === pageNumber,
    )!;
  }

  function navButton(
    fixture: ComponentFixture<TestHostComponent>,
    ariaLabel: string,
  ): HTMLButtonElement {
    return fixture.nativeElement.querySelector(
      `button[aria-label="${ariaLabel}"]`,
    ) as HTMLButtonElement;
  }

  function expectPageWindow(
    maxVisiblePages: number,
    currentPageIndex: number,
    expectedPages: number[],
    totalPages = 20,
  ): void {
    const fixture = createFixture();
    fixture.componentInstance.totalItems.set(totalPages);
    fixture.componentInstance.pageIndex.set(currentPageIndex);
    fixture.componentInstance.maxVisiblePages.set(maxVisiblePages);
    fixture.detectChanges();

    const renderedPages = pageNumbers(fixture);
    let expectedEllipses = 0;
    let previousPage: number | undefined;

    for (const page of expectedPages) {
      if (previousPage !== undefined && page - previousPage > 1) {
        expectedEllipses++;
      }

      previousPage = page;
    }

    expect(renderedPages).toEqual(expectedPages);
    expect(renderedPages.length).toBeLessThanOrEqual(maxVisiblePages);
    expect(renderedPages).toContain(currentPageIndex + 1);
    expect(
      fixture.nativeElement.querySelectorAll('.ui-pagination__ellipsis').length,
    ).toBe(expectedEllipses);

    if (maxVisiblePages >= 3) {
      expect(renderedPages[0]).toBe(1);
      expect(renderedPages[renderedPages.length - 1]).toBe(totalPages);
    }

    fixture.destroy();
  }

  it('creates a named navigation with the current page identified', () => {
    const fixture = createFixture();
    const nav: HTMLElement = fixture.nativeElement.querySelector('nav');
    const currentPage = fixture.nativeElement.querySelector(
      '[aria-current="page"]',
    );

    expect(nav.getAttribute('aria-label')).toBe('Records pagination');
    expect(currentPage.textContent?.trim()).toBe('1');
    expect(currentPage.getAttribute('aria-label')).toBe('Page 1');
  });

  it('requests valid page changes and keeps the page index controlled', () => {
    const fixture = createFixture();

    navButton(fixture, 'Next page').click();
    fixture.detectChanges();

    expect(fixture.componentInstance.changes()).toEqual([1]);
    expect(fixture.componentInstance.pageIndex()).toBe(1);
  });

  it('disables previous and first controls at the beginning', () => {
    const fixture = createFixture();

    expect(navButton(fixture, 'First page').disabled).toBe(true);
    expect(navButton(fixture, 'Previous page').disabled).toBe(true);
    expect(navButton(fixture, 'Next page').disabled).toBe(false);
  });

  it('disables next and last controls at the end', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageIndex.set(19);
    fixture.detectChanges();

    expect(navButton(fixture, 'Next page').disabled).toBe(true);
    expect(navButton(fixture, 'Last page').disabled).toBe(true);
    expect(navButton(fixture, 'Previous page').disabled).toBe(false);
  });

  it('normalizes out-of-range page indexes before rendering or emitting', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageIndex.set(200);
    fixture.detectChanges();

    expect(
      fixture.nativeElement
        .querySelector('[aria-current="page"]')
        .textContent?.trim(),
    )
      .toBe('20');
    expect(navButton(fixture, 'Next page').disabled).toBe(true);
  });

  it('renders all numeric pages when their count is within the configured maximum', () => {
    const fixture = createFixture();
    fixture.componentInstance.totalItems.set(6);
    fixture.componentInstance.maxVisiblePages.set(7);
    fixture.detectChanges();

    expect(pageNumbers(fixture)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(
      fixture.nativeElement.querySelectorAll('.ui-pagination__ellipsis').length,
    )
      .toBe(0);
  });

  it('disables every navigation control and renders no page numbers for an empty list', () => {
    const fixture = createFixture();
    fixture.componentInstance.totalItems.set(0);
    fixture.detectChanges();

    expect(pageNumbers(fixture)).toEqual([]);
    for (const button of fixture.nativeElement.querySelectorAll('button')) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
    }
    expect(fixture.componentInstance.changes()).toEqual([]);
  });

  it('keeps a single page enabled when the total is smaller than the page size', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageSize.set(10);
    fixture.componentInstance.totalItems.set(3);
    fixture.detectChanges();

    expect(pageNumbers(fixture)).toEqual([1]);
    expect(navButton(fixture, 'Previous page').disabled).toBe(true);
    expect(navButton(fixture, 'Next page').disabled).toBe(true);
  });

  it('distributes five numeric buttons near the start, center, and end', () => {
    expectPageWindow(5, 0, [1, 2, 3, 4, 20]);
    expectPageWindow(5, 9, [1, 9, 10, 11, 20]);
    expectPageWindow(5, 19, [1, 17, 18, 19, 20]);
  });

  it('distributes seven numeric buttons near the start, center, and end', () => {
    expectPageWindow(7, 0, [1, 2, 3, 4, 5, 6, 20]);
    expectPageWindow(7, 9, [1, 8, 9, 10, 11, 12, 20]);
    expectPageWindow(7, 19, [1, 15, 16, 17, 18, 19, 20]);
  });

  it('keeps consecutive pages around the current page near the start', () => {
    expectPageWindow(7, 4, [1, 3, 4, 5, 6, 7, 12], 12);
    expectPageWindow(7, 5, [1, 4, 5, 6, 7, 8, 12], 12);
  });

  it('shows the next page after navigating to page six of twelve', () => {
    const fixture = createFixture();
    fixture.componentInstance.totalItems.set(12);
    fixture.componentInstance.maxVisiblePages.set(7);
    fixture.detectChanges();

    pageNumberButton(fixture, 6).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.pageIndex()).toBe(5);
    expect(pageNumbers(fixture)).toEqual([1, 4, 5, 6, 7, 8, 12]);
    fixture.destroy();
  });

  it('distributes ten numeric buttons around the current page', () => {
    expectPageWindow(10, 9, [1, 6, 7, 8, 9, 10, 11, 12, 13, 20]);
  });

  it('renders every page without ellipses when the total fits the limit', () => {
    expectPageWindow(7, 2, [1, 2, 3, 4, 5, 6], 6);
  });

  it('keeps the current page visible with limits one and two', () => {
    expectPageWindow(1, 9, [10]);
    expectPageWindow(2, 0, [1, 20]);
    expectPageWindow(2, 10, [11, 20]);
    expectPageWindow(2, 19, [1, 20]);
  });

  it('caps an excessive maximum to keep the rendered navigation bounded', () => {
    const fixture = createFixture();
    fixture.componentInstance.totalItems.set(1_000_000_000);
    fixture.componentInstance.maxVisiblePages.set(1_000_000);
    fixture.componentInstance.pageIndex.set(500_000_000);
    fixture.detectChanges();

    expect(pageNumbers(fixture).length).toBeLessThanOrEqual(15);
    expect(pageNumbers(fixture)).toContain(500_000_001);
    expect(pageNumbers(fixture)[0]).toBe(1);
    const renderedPages = pageNumbers(fixture);
    expect(renderedPages[renderedPages.length - 1]).toBe(1_000_000_000);
  });

  it('supports icon-only controls with independent accessible labels and tooltips', () => {
    const fixture = createFixture();
    fixture.componentInstance.presentation.set('icon');
    fixture.detectChanges();

    const first = navButton(fixture, 'First page');

    expect(first.querySelector('svg')).toBeTruthy();
    expect(first.textContent?.trim()).toBe('');
    expect(first.title).toBe('Go to first');
  });

  it('uses the supplied template content in custom presentation mode', () => {
    const fixture = TestBed.createComponent(CustomTemplateHostComponent);
    fixture.detectChanges();
    fixture.detectChanges();

    const first: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-label="First page"]',
    );

    expect(first.textContent).toContain('Start over');
    expect(first.getAttribute('aria-label')).toBe('First page');
  });

  it('falls back to configured text for custom controls without a template', () => {
    const fixture = createFixture();
    fixture.componentInstance.presentation.set('custom');
    fixture.detectChanges();

    expect(navButton(fixture, 'First page').textContent?.trim()).toBe('First');
  });

  it('blocks navigation while disabled or loading', () => {
    const fixture = createFixture();
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    expect(navButton(fixture, 'Next page').disabled).toBe(true);
    navButton(fixture, 'Next page').click();
    expect(fixture.componentInstance.changes()).toEqual([]);
    expect(fixture.nativeElement.querySelector('nav').getAttribute('aria-busy'))
      .toBe('true');
  });
});
