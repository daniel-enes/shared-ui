import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UiFilterPanelActions } from './filter-panel-actions.directive';
import { UiFilterPanel } from './filter-panel';

@Component({
  imports: [UiFilterPanel, UiFilterPanelActions],
  template: `
    <ui-filter-panel
      title="Filtros"
      [expanded]="expanded()"
      (expandedChange)="expanded.set($event)"
      [activeFilterCount]="activeFilterCount()"
      [activeFilterCountLabel]="activeFilterCountLabel()"
      [maxWidth]="maxWidth()"
    >
      <label class="projected-field">
        Nome
        <input />
      </label>
      <button uiFilterPanelActions type="button">Limpar</button>
      <button uiFilterPanelActions type="submit">Pesquisar</button>
    </ui-filter-panel>
  `,
})
class TestHostComponent {
  readonly expanded = signal(true);
  readonly activeFilterCount = signal<number | undefined>(undefined);
  readonly activeFilterCountLabel = signal('');
  readonly maxWidth = signal('44rem');
}

describe('UiFilterPanel', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent, UiFilterPanel],
    }).compileComponents();
  });

  function createFixture(): ComponentFixture<TestHostComponent> {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('defaults to expanded when the consumer does not bind expanded', () => {
    const fixture = TestBed.createComponent(UiFilterPanel);
    fixture.componentRef.setInput('title', 'Filters');
    fixture.detectChanges();

    expect(fixture.componentInstance.expanded()).toBe(true);
    expect(
      (fixture.nativeElement.querySelector('.ui-filter-panel__content') as HTMLElement)
        .hidden,
    ).toBe(false);
  });

  it('creates an expanded panel with a native toggle and linked content', () => {
    const fixture = createFixture();
    const toggle = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const content = fixture.nativeElement.querySelector(
      '.ui-filter-panel__content',
    ) as HTMLElement;

    expect(toggle.type).toBe('button');
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-controls')).toBe(content.id);
    expect(content.id).toBeTruthy();
    expect(content.hidden).toBe(false);
  });

  it('toggles expanded state by click and keeps the bound state synchronized', () => {
    const fixture = createFixture();
    const toggle = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    toggle.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.expanded()).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(
      (fixture.nativeElement.querySelector('.ui-filter-panel__content') as HTMLElement)
        .hidden,
    ).toBe(true);

    toggle.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.expanded()).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
  });

  it('reflects externally updated expanded state', () => {
    const fixture = createFixture();
    const toggle = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const content = fixture.nativeElement.querySelector(
      '.ui-filter-panel__content',
    ) as HTMLElement;

    fixture.componentInstance.expanded.set(false);
    fixture.detectChanges();

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(content.hidden).toBe(true);
  });

  it('uses native button keyboard focus and retains the native activation target', () => {
    const fixture = createFixture();
    const toggle = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    toggle.focus();
    expect(document.activeElement).toBe(toggle);

    toggle.click();
    fixture.detectChanges();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('projects fields separately from optional actions', () => {
    const fixture = createFixture();

    expect(
      fixture.nativeElement.querySelector('.ui-filter-panel__fields .projected-field'),
    ).toBeTruthy();
    expect(
      fixture.nativeElement.querySelectorAll('.ui-filter-panel__actions button'),
    ).toHaveLength(2);
  });

  it('requires consumer-localized text for positive counts and preserves its wording', () => {
    const fixture = createFixture();
    const count = (): HTMLElement | null =>
      fixture.nativeElement.querySelector('.ui-filter-panel__count');

    expect(count()).toBeNull();

    fixture.componentInstance.activeFilterCount.set(0);
    fixture.detectChanges();
    expect(count()).toBeNull();

    fixture.componentInstance.activeFilterCount.set(-1);
    fixture.detectChanges();
    expect(count()).toBeNull();

    fixture.componentInstance.activeFilterCount.set(1);
    fixture.detectChanges();
    expect(count()).toBeNull();

    fixture.componentInstance.activeFilterCountLabel.set('1 active filter');
    fixture.detectChanges();
    expect(count()?.textContent?.trim()).toBe('1 active filter');
    expect(count()?.hasAttribute('aria-live')).toBe(false);

    fixture.componentInstance.activeFilterCount.set(3);
    fixture.componentInstance.activeFilterCountLabel.set('3 filtres actifs');
    fixture.detectChanges();
    expect(count()?.textContent?.trim()).toBe('3 filtres actifs');

    fixture.componentInstance.activeFilterCountLabel.set('3 active filters');
    fixture.detectChanges();
    expect(count()?.textContent?.trim()).toBe('3 active filters');

    fixture.componentInstance.activeFilterCount.set(0);
    fixture.detectChanges();
    expect(count()).toBeNull();
  });

  it('updates the maximum width from its input while remaining fluid', () => {
    const fixture = createFixture();
    const panel = fixture.nativeElement.querySelector('.ui-filter-panel') as HTMLElement;

    expect(panel.style.getPropertyValue('--ui-filter-panel-max-width')).toBe('44rem');

    fixture.componentInstance.maxWidth.set('60rem');
    fixture.detectChanges();

    expect(panel.style.getPropertyValue('--ui-filter-panel-max-width')).toBe('60rem');
  });
});
