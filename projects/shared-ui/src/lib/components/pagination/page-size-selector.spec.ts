import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UiPageSizeSelector } from './page-size-selector';

@Component({
  imports: [UiPageSizeSelector],
  template: `
    <ui-page-size-selector
      [pageSize]="pageSize()"
      [pageSizeOptions]="options()"
      [labels]="labels"
      [visible]="visible()"
      [disabled]="disabled()"
      (pageSizeChange)="onPageSizeChange($event)"
      (pageIndexChange)="onPageIndexChange($event)"
    />
  `,
})
class TestHostComponent {
  readonly pageSize = signal(10);
  readonly options = signal<readonly number[]>([10, 25, 50]);
  readonly labels = {
    label: 'Rows per page',
    optionLabel: (size: number) => `${size} rows`,
  };
  readonly visible = signal(true);
  readonly disabled = signal(false);
  readonly events = signal<string[]>([]);

  onPageSizeChange(pageSize: number): void {
    this.events.update(events => [...events, `size:${pageSize}`]);
    this.pageSize.set(pageSize);
  }

  onPageIndexChange(pageIndex: number): void {
    this.events.update(events => [...events, `page:${pageIndex}`]);
  }
}

describe('UiPageSizeSelector', () => {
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

  it('renders the controlled value and configured options with an associated label', () => {
    const fixture = createFixture();
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');

    expect(select.value).toBe('10');
    expect(Array.from(select.options).map(option => option.textContent?.trim())).toEqual([
      '10 rows',
      '25 rows',
      '50 rows',
    ]);
    expect(Array.from(select.options).map(option => option.value)).toEqual([
      '10',
      '25',
      '50',
    ]);
    expect(label.htmlFor).toBe(select.id);
    expect(label.textContent).toContain('Rows per page');
  });

  it('uses its default page size options when the consumer omits them', () => {
    const fixture = TestBed.createComponent(UiPageSizeSelector);
    fixture.componentRef.setInput('labels', { label: 'Page size' });
    fixture.detectChanges();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    expect(Array.from(select.options).map(option => option.value)).toEqual([
      '10',
      '25',
      '50',
    ]);
  });

  it('emits the new size and a request to return to page index zero', () => {
    const fixture = createFixture();
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    select.value = '25';
    select.dispatchEvent(new Event('change', { bubbles: true }));

    expect(fixture.componentInstance.events()).toEqual(['size:25', 'page:0']);
  });

  it('does not emit for an unchanged or invalid size', () => {
    const fixture = createFixture();
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    select.value = '10';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    select.value = '999';
    select.dispatchEvent(new Event('change', { bubbles: true }));

    expect(fixture.componentInstance.events()).toEqual([]);
  });

  it('does not render when hidden or when there is no selectable alternative', () => {
    const fixture = createFixture();
    fixture.componentInstance.visible.set(false);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('select')).toBeFalsy();

    fixture.componentInstance.visible.set(true);
    fixture.componentInstance.options.set([10]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('select')).toBeFalsy();
  });

  it('disables the select and ignores changes when disabled', () => {
    const fixture = createFixture();
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    expect(select.disabled).toBe(true);

    select.value = '25';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    expect(fixture.componentInstance.events()).toEqual([]);
  });
});
