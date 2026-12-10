import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UiPageJump } from './page-jump';

@Component({
  imports: [UiPageJump],
  template: `
    <ui-page-jump
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [totalItems]="totalItems()"
      [labels]="{ label: 'Go to page', confirm: 'Go' }"
      [disabled]="disabled()"
      (pageIndexChange)="onPageIndexChange($event)"
    />
  `,
})
class TestHostComponent {
  readonly pageIndex = signal(1);
  readonly pageSize = signal(10);
  readonly totalItems = signal(95);
  readonly disabled = signal(false);
  readonly changes = signal<number[]>([]);

  onPageIndexChange(pageIndex: number): void {
    this.changes.update(changes => [...changes, pageIndex]);
    this.pageIndex.set(pageIndex);
  }
}

describe('UiPageJump', () => {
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

  function enterPage(fixture: ComponentFixture<TestHostComponent>, page: string): void {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = page;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  }

  it('renders a labeled numeric field with valid minimum and maximum bounds', () => {
    const fixture = createFixture();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const label: HTMLLabelElement = fixture.nativeElement.querySelector('label');

    expect(input.type).toBe('number');
    expect(input.min).toBe('1');
    expect(input.max).toBe('10');
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent).toContain('Go to page');
  });

  it('emits a zero-based index for a valid page and updates from the controlled input', () => {
    const fixture = createFixture();
    enterPage(fixture, '8');

    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.changes()).toEqual([7]);
    expect(fixture.componentInstance.pageIndex()).toBe(7);
    expect((fixture.nativeElement.querySelector('input') as HTMLInputElement).value)
      .toBe('8');
  });

  it('does not emit for empty, fractional, or out-of-range page numbers', () => {
    const fixture = createFixture();
    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');

    for (const value of ['', '2.5', '0', '11']) {
      enterPage(fixture, value);
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      fixture.detectChanges();
    }

    expect(fixture.componentInstance.changes()).toEqual([]);
  });

  it('does not emit a duplicate request for the current page', () => {
    const fixture = createFixture();
    enterPage(fixture, '2');

    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(fixture.componentInstance.changes()).toEqual([]);
  });

  it('supports form submission from the keyboard with Enter', () => {
    const fixture = createFixture();
    enterPage(fixture, '7');

    const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(fixture.componentInstance.changes()).toEqual([6]);
  });

  it('disables the field and confirmation when disabled or when no pages exist', () => {
    const fixture = createFixture();
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    let input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    let button: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    expect(input.disabled).toBe(true);
    expect(button.disabled).toBe(true);

    fixture.componentInstance.disabled.set(false);
    fixture.componentInstance.totalItems.set(0);
    fixture.detectChanges();
    input = fixture.nativeElement.querySelector('input');
    button = fixture.nativeElement.querySelector('button');
    expect(input.disabled).toBe(true);
    expect(button.disabled).toBe(true);
  });
});
