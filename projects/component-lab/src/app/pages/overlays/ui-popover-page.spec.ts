import { OverlayContainer } from '@angular/cdk/overlay';
import { TestBed } from '@angular/core/testing';
import { UiPopoverPage } from './ui-popover-page';

describe('UiPopoverPage', () => {
  it('demonstrates the real popover and its external control', async () => {
    await TestBed.configureTestingModule({ imports: [UiPopoverPage] }).compileComponents();
    const fixture = TestBed.createComponent(UiPopoverPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const buttons = Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLButtonElement[];
    const open = buttons.find(button => button.textContent?.includes('Abrir externamente'));
    const close = buttons.find(button => button.textContent?.includes('Fechar externamente'));
    expect(open).toBeTruthy();
    expect(close).toBeTruthy();
    open?.click();
    fixture.detectChanges();

    const container = TestBed.inject(OverlayContainer).getContainerElement();
    expect(container.querySelector('[role="dialog"]')?.textContent)
      .toContain('Estado compartilhado com o consumidor.');
    expect(fixture.nativeElement.textContent).toContain('Aberto: sim');

    close?.click();
    fixture.detectChanges();
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Aberto: não');
    fixture.destroy();
  });
});
