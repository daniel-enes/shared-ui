import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { UiFilterPanelPage } from './ui-filter-panel-page';

describe('UiFilterPanelPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiFilterPanelPage],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function createFixture(): ComponentFixture<UiFilterPanelPage> {
    const fixture = TestBed.createComponent(UiFilterPanelPage);
    fixture.detectChanges();
    return fixture;
  }

  it('moves focus only after the asynchronous results, empty, or error state is rendered', async () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const outcomeSelect = fixture.nativeElement.querySelector(
      '#search-outcome',
    ) as HTMLSelectElement;
    const submitButton = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    const resultsRegion = fixture.nativeElement.querySelector(
      'ui-results-region > section',
    ) as HTMLElement;

    for (const outcome of ['results', 'empty', 'error'] as const) {
      outcomeSelect.value = outcome;
      outcomeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      fixture.detectChanges();

      submitButton.focus();
      expect(document.activeElement).toBe(submitButton);

      submitButton.click();
      fixture.detectChanges();

      expect(resultsRegion.getAttribute('aria-busy')).toBe('true');
      expect(document.activeElement).toBe(submitButton);

      await vi.advanceTimersByTimeAsync(349);
      fixture.detectChanges();
      expect(document.activeElement).toBe(submitButton);

      await vi.advanceTimersByTimeAsync(1);
      fixture.detectChanges();
      await fixture.whenStable();

      expect(resultsRegion.getAttribute('aria-busy')).toBe('false');
      expect(document.activeElement).toBe(resultsRegion);

      if (outcome === 'results') {
        expect(fixture.nativeElement.textContent).toContain('Registros encontrados');
      } else if (outcome === 'empty') {
        expect(fixture.nativeElement.textContent).toContain('Nenhum registro encontrado');
      } else {
        expect(fixture.nativeElement.textContent).toContain(
          'Não foi possível concluir a pesquisa',
        );
      }
    }
  });
});
