import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { UiConfirmDialogHost } from './confirm-dialog-host';
import { UiConfirmDialogService } from './confirm-dialog.service';

const bootstrapMock = vi.hoisted(() => {
  type Options = {
    backdrop: boolean | 'static';
    keyboard: boolean;
  };

  class MockBootstrapModal {
    static readonly instances: MockBootstrapModal[] = [];

    readonly show = vi.fn();
    readonly hide = vi.fn();
    readonly dispose = vi.fn();

    constructor(
      readonly element: HTMLElement,
      readonly options: Options,
    ) {
      MockBootstrapModal.instances.push(this);
    }
  }

  return { MockBootstrapModal };
});

vi.mock('bootstrap/js/dist/modal.js', () => ({
  default: bootstrapMock.MockBootstrapModal,
}));

@Component({
  imports: [UiConfirmDialogHost],
  template: '<ui-confirm-dialog-host />',
})
class TestHostComponent {}

describe('UiConfirmDialogHost', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let service: UiConfirmDialogService;

  beforeEach(async () => {
    bootstrapMock.MockBootstrapModal.instances.length = 0;

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    service = TestBed.inject(UiConfirmDialogService);
    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  function getModalElement(): HTMLElement {
    const element = fixture.nativeElement.querySelector('.modal') as HTMLElement | null;

    if (!element) {
      throw new Error('The active confirmation modal was not rendered');
    }

    return element;
  }

  async function renderConfirmationModal(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    getBootstrapModal();
  }

  function getBootstrapModal() {
    const modal = bootstrapMock.MockBootstrapModal.instances.at(-1);

    if (!modal) {
      throw new Error('Bootstrap Modal instance was not created after rendering the confirmation');
    }

    return modal;
  }

  function dispatchBootstrapEvent(element: HTMLElement, eventName: string): void {
    element.dispatchEvent(new Event(eventName, { bubbles: true }));
  }

  function getModalButtons(): HTMLButtonElement[] {
    return Array.from(getModalElement().querySelectorAll('.modal-footer button'));
  }

  it('integrates the service with UiModal and resolves true from the confirm button', async () => {
    const result = service.confirm({
      title: 'Publicar avaliação',
      message: 'Deseja publicar?',
      confirmText: 'Publicar',
      cancelText: 'Voltar',
      confirmVariant: 'outline-danger',
    });
    await renderConfirmationModal();

    const modalElement = getModalElement();
    const modal = getBootstrapModal();
    const buttons = getModalButtons();

    expect(modal.show).toHaveBeenCalledTimes(1);
    expect(modalElement.textContent).toContain('Publicar avaliação');
    expect(modalElement.textContent).toContain('Deseja publicar?');
    expect(buttons[0].textContent).toContain('Voltar');
    expect(buttons[0].classList).toContain('btn-secondary');
    expect(buttons[1].textContent).toContain('Publicar');
    expect(buttons[1].classList).toContain('btn-outline-danger');

    buttons[1].click();
    fixture.detectChanges();
    expect(modal.hide).toHaveBeenCalledTimes(1);

    dispatchBootstrapEvent(modalElement, 'hidden.bs.modal');
    await expect(result).resolves.toBe(true);
    expect(service.dialog()).toBeNull();
    fixture.destroy();
  });

  it('resolves false when the modal X button is used', async () => {
    const result = service.confirm({
      title: 'Confirm action', message: 'Continue?', confirmText: 'Confirm', cancelText: 'Cancel'
    });
    await renderConfirmationModal();

    const modalElement = getModalElement();
    const modal = getBootstrapModal();

    (modalElement.querySelector('.btn-close') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(modal.hide).toHaveBeenCalledTimes(1);

    dispatchBootstrapEvent(modalElement, 'hidden.bs.modal');
    await expect(result).resolves.toBe(false);
    fixture.destroy();
  });

  it.each(['backdrop', 'Escape'])('resolves false when closed by %s', async () => {
    const result = service.confirm({
      title: 'Confirm action', message: 'Continue?', confirmText: 'Confirm', cancelText: 'Cancel'
    });
    await renderConfirmationModal();

    dispatchBootstrapEvent(getModalElement(), 'hidden.bs.modal');

    await expect(result).resolves.toBe(false);
    expect(service.dialog()).toBeNull();
    fixture.destroy();
  });

  it('does not replace the active dialog until it is hidden, then shows the queued request', async () => {
    const first = service.confirm({
      title: 'First', message: 'First request', confirmText: 'Confirm', cancelText: 'Cancel'
    });
    const second = service.confirm({
      title: 'Second', message: 'Second request', confirmText: 'Confirm', cancelText: 'Cancel'
    });
    await renderConfirmationModal();

    const firstElement = getModalElement();
    const modal = getBootstrapModal();
    expect(firstElement.textContent).toContain('First request');
    expect(firstElement.textContent).not.toContain('Second request');
    expect(modal.show).toHaveBeenCalledTimes(1);

    getModalButtons()[1].click();
    fixture.detectChanges();
    dispatchBootstrapEvent(firstElement, 'hidden.bs.modal');
    await expect(first).resolves.toBe(true);
    await renderConfirmationModal();

    const secondElement = getModalElement();
    expect(secondElement.textContent).toContain('Second request');
    expect(modal.show).toHaveBeenCalledTimes(2);

    getModalButtons()[0].click();
    fixture.detectChanges();
    dispatchBootstrapEvent(secondElement, 'hidden.bs.modal');
    await expect(second).resolves.toBe(false);
    fixture.destroy();
  });

  it('resolves active and queued requests as false when the host is destroyed', async () => {
    const active = service.confirm({
      title: 'Active request', message: 'Active request', confirmText: 'Confirm', cancelText: 'Cancel'
    });
    const queued = service.confirm({
      title: 'Queued request', message: 'Queued request', confirmText: 'Confirm', cancelText: 'Cancel'
    });

    fixture.destroy();

    await expect(Promise.all([active, queued])).resolves.toEqual([false, false]);
    expect(service.dialog()).toBeNull();
    expect(service.open()).toBe(false);
  });
});
