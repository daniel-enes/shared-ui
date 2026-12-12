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
    vi.restoreAllMocks();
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

  function makeSecondSearchFinishFirst(): void {
    const fakeSetTimeout = globalThis.setTimeout;
    let searchCount = 0;

    vi.spyOn(globalThis, 'setTimeout').mockImplementation(
      (handler, timeout, ...args) => {
        if (timeout !== 350) {
          return fakeSetTimeout(handler, timeout, ...args);
        }

        const delay = searchCount++ === 0 ? 700 : 350;

        return fakeSetTimeout(handler, delay, ...args);
      },
    );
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

    const lastPage = fixture.nativeElement.querySelector(
      'button[aria-label="Próxima página"]',
    ) as HTMLButtonElement;
    lastPage.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(fixture.nativeElement.textContent).toContain(
      'Exibindo 11–12 de 12 solicitações',
    );
    expect(
      (fixture.nativeElement.querySelector(
        'button[aria-label="Próxima página"]',
      ) as HTMLButtonElement).disabled,
    ).toBe(true);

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
    expect(fixture.nativeElement.querySelector('ui-paginator')).toBeNull();
    expect(document.activeElement).toBe(region);

    const clear = fixture.nativeElement.querySelector(
      '.ui-filter-panel__actions button[type="button"]',
    ) as HTMLButtonElement;
    clear.focus();
    clear.click();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(clear);
    expect(
      (fixture.nativeElement.querySelector(
        'ui-form-input input',
      ) as HTMLInputElement).value,
    ).toBe('');
    expect(fixture.nativeElement.textContent).toContain(
      'Envie os filtros para consultar as solicitações.',
    );
    expect(fixture.nativeElement.querySelector('ui-paginator')).toBeNull();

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

  it('uses the paginator page-index event to reset to the first record when the page size changes', async () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const submit = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    submit.click();
    fixture.detectChanges();
    await completeSearch(fixture);

    const nextPage = fixture.nativeElement.querySelector(
      'button[aria-label="Próxima página"]',
    ) as HTMLButtonElement;
    nextPage.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain(
      'Exibindo 6–10 de 12 solicitações',
    );

    const pageSize = fixture.nativeElement.querySelector(
      'ui-page-size-selector select',
    ) as HTMLSelectElement;
    pageSize.value = '10';
    pageSize.focus();
    pageSize.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(10);
    expect(fixture.nativeElement.querySelector('tbody tr td')?.textContent).toContain(
      '1001',
    );
    expect(fixture.nativeElement.textContent).toContain(
      'Exibindo 1–10 de 12 solicitações',
    );
    expect(document.activeElement).toBe(pageSize);
  });

  it('consumes the simulated failure once and allows the next search to succeed', async () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const failureToggle = fixture.nativeElement.querySelector(
      '#simulate-request-failure',
    ) as HTMLInputElement;
    const submit = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;

    failureToggle.checked = true;
    failureToggle.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    submit.click();
    fixture.detectChanges();
    expect(failureToggle.checked).toBe(false);

    await completeSearch(fixture);
    expect(fixture.nativeElement.textContent).toContain(
      'Não foi possível concluir a pesquisa',
    );

    submit.click();
    fixture.detectChanges();
    await completeSearch(fixture);

    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(5);
    expect(fixture.nativeElement.textContent).toContain(
      'Exibindo 1–5 de 12 solicitações',
    );
  });

  it('ignores a stale response that completes after a newer search and does not refocus for it', async () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    makeSecondSearchFinishFirst();

    enterRequester(fixture, 'Ana Costa');
    const submit = fixture.nativeElement.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement;
    submit.focus();
    submit.click();
    fixture.detectChanges();

    enterRequester(fixture, 'Bruno Lima');
    submit.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(submit);

    await vi.advanceTimersByTimeAsync(350);
    fixture.detectChanges();
    await fixture.whenStable();

    const region = fixture.nativeElement.querySelector(
      'ui-results-region > section',
    ) as HTMLElement;
    expect(fixture.nativeElement.querySelector('tbody tr td:nth-child(2)')?.textContent)
      .toContain('Bruno Lima');
    expect(document.activeElement).toBe(region);

    submit.focus();
    await vi.advanceTimersByTimeAsync(350);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('tbody tr td:nth-child(2)')?.textContent)
      .toContain('Bruno Lima');
    expect(document.activeElement).toBe(submit);
  });
});
