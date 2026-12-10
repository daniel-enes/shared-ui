import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type {
  UiPaginationRange,
  UiPaginatorLabels,
} from './pagination.model';
import { UiPaginator } from './paginator';

const TEST_LABELS: UiPaginatorLabels = {
  ariaLabel: 'Table pages',
  pagination: {
    pageLabel: page => `Page ${page}`,
    firstPage: { ariaLabel: 'First page', text: 'First' },
    previousPage: { ariaLabel: 'Previous page', text: 'Previous' },
    nextPage: { ariaLabel: 'Next page', text: 'Next' },
    lastPage: { ariaLabel: 'Last page', text: 'Last' },
  },
  pageSize: { label: 'Rows per page' },
  pageJump: { label: 'Go to page', confirm: 'Go' },
  summary: {
    format: (range: UiPaginationRange) =>
      `${range.start}-${range.end} of ${range.totalItems} entries`,
    emptyText: 'No entries',
  },
};

@Component({
  imports: [UiPaginator],
  template: `
    <ui-paginator
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [totalItems]="totalItems()"
      [labels]="labels"
      [showPageJump]="showPageJump()"
      [showSummary]="showSummary()"
      [showPageSizeSelector]="showPageSizeSelector()"
      [controlPresentation]="presentation()"
      [loading]="loading()"
      [disabled]="disabled()"
      (pageIndexChange)="onPageIndexChange($event)"
      (pageSizeChange)="onPageSizeChange($event)"
    />
  `,
})
class TestHostComponent {
  readonly pageIndex = signal(1);
  readonly pageSize = signal(10);
  readonly totalItems = signal(95);
  readonly labels = TEST_LABELS;
  readonly showPageJump = signal(false);
  readonly showSummary = signal(true);
  readonly showPageSizeSelector = signal(true);
  readonly presentation = signal<'text' | 'icon' | 'custom'>('text');
  readonly loading = signal(false);
  readonly disabled = signal(false);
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

describe('UiPaginator', () => {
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

  it('composes the navigation, summary, and page-size selector', () => {
    const fixture = createFixture();

    expect(fixture.nativeElement.querySelector('ui-pagination nav')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ui-pagination-summary p').textContent)
      .toContain('11-20 of 95 entries');
    expect(fixture.nativeElement.querySelector('ui-page-size-selector select'))
      .toBeTruthy();
    expect(fixture.nativeElement.querySelector('ui-page-jump')).toBeFalsy();
  });

  it('relays page and page-size events without keeping a second page state', () => {
    const fixture = createFixture();
    const next: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-label="Next page"]',
    );
    next.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.events()).toEqual(['page:2']);
    expect(fixture.componentInstance.pageIndex()).toBe(2);

    const select: HTMLSelectElement = fixture.nativeElement.querySelector(
      'ui-page-size-selector select',
    );
    select.value = '25';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.events().slice(1)).toEqual([
      'size:25',
      'page:0',
    ]);
    expect(fixture.componentInstance.pageIndex()).toBe(0);
    expect(fixture.componentInstance.pageSize()).toBe(25);
  });

  it('uses default page size options without requiring the consumer to pass them', () => {
    const fixture = createFixture();
    const select: HTMLSelectElement = fixture.nativeElement.querySelector(
      'ui-page-size-selector select',
    );

    expect(Array.from(select.options).map(option => option.value)).toEqual([
      '10',
      '25',
      '50',
    ]);
  });

  it('can hide summary and page-size selector and show direct page navigation', () => {
    const fixture = createFixture();
    fixture.componentInstance.showSummary.set(false);
    fixture.componentInstance.showPageSizeSelector.set(false);
    fixture.componentInstance.showPageJump.set(true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ui-pagination-summary')).toBeFalsy();
    expect(fixture.nativeElement.querySelector('ui-page-size-selector')).toBeFalsy();
    expect(fixture.nativeElement.querySelector('ui-page-jump input')).toBeTruthy();
  });

  it('passes loading state to disable the composed interactions', () => {
    const fixture = createFixture();
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();

    expect(
      (fixture.nativeElement.querySelector(
        'button[aria-label="Next page"]',
      ) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(
      (fixture.nativeElement.querySelector(
        'ui-page-size-selector select',
      ) as HTMLSelectElement).disabled,
    ).toBe(true);
  });

  it('passes disabled state through and shows the composed empty summary', () => {
      const fixture = createFixture();
      fixture.componentInstance.disabled.set(true);
      fixture.detectChanges();

      expect(
        (fixture.nativeElement.querySelector(
          'button[aria-label="Next page"]',
        ) as HTMLButtonElement).disabled,
      ).toBe(true);

      fixture.componentInstance.disabled.set(false);
      fixture.componentInstance.totalItems.set(0);
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain('No entries');
      expect(fixture.nativeElement.querySelectorAll('.ui-pagination__number').length)
        .toBe(0);
  });

  it('passes icon presentation and customizable summary labels to children', () => {
    const fixture = createFixture();
    fixture.componentInstance.presentation.set('icon');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('button[aria-label="Next page"] svg'))
      .toBeTruthy();
    expect(fixture.nativeElement.querySelector('ui-pagination-summary p').textContent)
      .toContain('11-20 of 95 entries');
  });
});
