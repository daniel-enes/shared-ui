import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UiResultsRegion } from './results-region';

@Component({
  imports: [UiResultsRegion],
  template: `
    <button id="outside" type="button">Outside</button>
    <ui-results-region
      #resultsRegion
      label="Search results"
      [busy]="busy()"
    >
      @if (state()) {
        <p>{{ state() }}</p>
      }
    </ui-results-region>
  `,
})
class TestHostComponent {
  readonly busy = signal(false);
  readonly state = signal('Initial results');
  readonly resultsRegion = viewChild(UiResultsRegion);
}

describe('UiResultsRegion', () => {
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

  it('creates a named, programmatically focusable region', () => {
    const fixture = createFixture();
    const region = fixture.nativeElement.querySelector(
      'ui-results-region > section',
    ) as HTMLElement;

    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-label')).toBe('Search results');
    expect(region.getAttribute('tabindex')).toBe('-1');
  });

  it('synchronizes aria-busy and projects consumer content', () => {
    const fixture = createFixture();
    const region = fixture.nativeElement.querySelector(
      'ui-results-region > section',
    ) as HTMLElement;

    expect(region.getAttribute('aria-busy')).toBe('false');
    expect(region.textContent).toContain('Initial results');

    fixture.componentInstance.busy.set(true);
    fixture.componentInstance.state.set('Loading');
    fixture.detectChanges();

    expect(region.getAttribute('aria-busy')).toBe('true');
    expect(region.textContent).toContain('Loading');
  });

  it('focuses the root only when explicitly requested', async () => {
    const fixture = createFixture();
    const region = fixture.nativeElement.querySelector(
      'ui-results-region > section',
    ) as HTMLElement;
    const outside = fixture.nativeElement.querySelector('#outside') as HTMLButtonElement;

    outside.focus();
    fixture.componentInstance.state.set('Updated results');
    fixture.detectChanges();
    await fixture.whenStable();

    expect(document.activeElement).toBe(outside);

    fixture.componentInstance.resultsRegion()!.focus();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(document.activeElement).toBe(region);
  });

  it('keeps the root mounted as projected content changes state', () => {
    const fixture = createFixture();
    const initialRegion = fixture.nativeElement.querySelector(
      'ui-results-region > section',
    ) as HTMLElement;

    fixture.componentInstance.state.set('');
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('ui-results-region > section'),
    ).toBe(initialRegion);

    fixture.componentInstance.state.set('No results');
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('ui-results-region > section'),
    ).toBe(initialRegion);
  });
});
