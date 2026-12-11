import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { FilteredListPage } from './filtered-list-page';

describe('FilteredListPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilteredListPage],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function createFixture(): ComponentFixture<FilteredListPage> {
    const fixture = TestBed.createComponent(FilteredListPage);
    fixture.detectChanges();
    return fixture;
  }

  function enterRequester(
    fixture: ComponentFixture<FilteredListPage>,
    value: string,
  ): void {
    const input = fixture.nativeElement.querySelector(
      'ui-form-input input',
    ) as HTMLInputElement;

    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  }

  async function completeSearch(
    fixture: ComponentFixture<FilteredListPage>,
  ): Promise<void> {
    await vi.advanceTimersByTimeAsync(350);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  it('starts without results and filters, paginates, then resets to the first page for a new search', async () => {
    vi.useFakeTimers();
    const fixture = createFixture();

    expect(fixture.nativeElement.textContent).toContain(
      'Envie os filtros para consultar as solicitações.',
    );
    expect(fixture.nativeElement.querySelector('ui-paginator')).toBeNull();

    const submit = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    submit.focus();
    submit.click();
    fixture.detectChanges();

    const region = fixture.nativeElement.querySelector(
      'ui-results-region > section',
    ) as HTMLElement;
    expect(region.getAttribute('aria-busy')).toBe('true');
    expect(document.activeElement).toBe(submit);

    await completeSearch(fixture);

    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(5);
    expect(fixture.nativeElement.textContent).toContain(
      'Exibindo 1–5 de 12 solicitações',
    );
    expect(document.activeElement).toBe(region);

    const nextPage = fixture.nativeElement.querySelector(
      'button[aria-label="Próxima página"]',
    ) as HTMLButtonElement;
    nextPage.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Exibindo 6–10 de 12 solicitações',
    );

    enterRequester(fixture, 'Ana Costa');
    submit.click();
    fixture.detectChanges();
    await completeSearch(fixture);

    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(fixture.nativeElement.textContent).toContain(
      'Exibindo 1–2 de 2 solicitações',
    );
    expect(document.activeElement).toBe(region);
  });

  it('does not focus while loading or on clearing, then focuses the final empty and error states', async () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    enterRequester(fixture, 'Não existe');

    const submit = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    const region = fixture.nativeElement.querySelector(
      'ui-results-region > section',
    ) as HTMLElement;

    submit.focus();
    submit.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(submit);

    await completeSearch(fixture);

    expect(fixture.nativeElement.textContent).toContain(
      'Nenhuma solicitação encontrada',
    );
    expect(document.activeElement).toBe(region);

    const clear = fixture.nativeElement.querySelector(
      '.ui-filter-panel__actions button[type="button"]',
    ) as HTMLButtonElement;
    clear.focus();
    clear.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(clear);

    const failureToggle = fixture.nativeElement.querySelector(
      '#simulate-request-failure',
    ) as HTMLInputElement;
    failureToggle.checked = true;
    failureToggle.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    submit.focus();
    submit.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(submit);

    await completeSearch(fixture);

    expect(fixture.nativeElement.textContent).toContain(
      'Não foi possível concluir a pesquisa',
    );
    expect(document.activeElement).toBe(region);
  });
});
