import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { UiPaginationRange } from './pagination.model';
import { UiPaginationSummary } from './pagination-summary';

@Component({
  imports: [UiPaginationSummary],
  template: `
    <ui-pagination-summary
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [totalItems]="totalItems()"
      [formatSummary]="formatSummary"
      [emptyText]="emptyText()"
      [visible]="visible()"
    />
  `,
})
class TestHostComponent {
  readonly pageIndex = signal(1);
  readonly pageSize = signal(20);
  readonly totalItems = signal(237);
  readonly emptyText = signal('There are no records.');
  readonly visible = signal(true);
  readonly formatSummary = (range: UiPaginationRange): string =>
    `${range.start}-${range.end} of ${range.totalItems} rows`;
}

describe('UiPaginationSummary', () => {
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

  it('formats the current record interval using consumer-provided structure', () => {
    const fixture = createFixture();
    const summary: HTMLElement = fixture.nativeElement.querySelector('p');

    expect(summary.textContent).toContain('21-40 of 237 rows');
    expect(summary.getAttribute('aria-live')).toBe('polite');
  });

  it('uses the consumer-provided empty text when the total is zero', () => {
    const fixture = createFixture();
    fixture.componentInstance.totalItems.set(0);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('There are no records.');
  });

  it('clamps an out-of-range controlled page before formatting the interval', () => {
    const fixture = createFixture();
    fixture.componentInstance.pageIndex.set(30);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('221-237 of 237 rows');
  });

  it('does not render when hidden', () => {
    const fixture = createFixture();
    fixture.componentInstance.visible.set(false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('p')).toBeFalsy();
  });
});
