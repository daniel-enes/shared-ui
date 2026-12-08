import { TestBed } from '@angular/core/testing';
import { UiConfirmDialogService } from './confirm-dialog.service';

describe('UiConfirmDialogService', () => {
  let service: UiConfirmDialogService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [UiConfirmDialogService],
    });

    service = TestBed.inject(UiConfirmDialogService);
  });

  it('uses defaults for optional confirmation properties', async () => {
    const unregisterHost = service.registerHost();
    const result = service.confirm({ message: 'Continue?' });

    expect(service.dialog()).toEqual({
      title: 'Confirmar ação',
      message: 'Continue?',
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      confirmVariant: 'primary',
    });

    service.requestClose(true);
    service.modalHidden();

    await expect(result).resolves.toBe(true);
    unregisterHost();
  });

  it('returns false immediately when no host is registered', async () => {
    await expect(service.confirm({ message: 'Continue?' })).resolves.toBe(false);
    expect(service.dialog()).toBeNull();
  });

  it('resolves a request only once when it is completed', async () => {
    const unregisterHost = service.registerHost();
    const result = service.confirm({ message: 'Continue?' });
    const onResolved = vi.fn();

    result.then(onResolved);
    service.requestClose(true);
    service.modalHidden();
    service.modalHidden();
    await result;

    expect(onResolved).toHaveBeenCalledTimes(1);
    expect(service.dialog()).toBeNull();

    unregisterHost();
  });

  it('preserves the active request until it is hidden and then presents the next one', async () => {
    const unregisterHost = service.registerHost();
    const first = service.confirm({ title: 'First', message: 'First message' });
    const second = service.confirm({ title: 'Second', message: 'Second message' });

    expect(service.dialog()?.title).toBe('First');
    expect(service.open()).toBe(true);

    service.requestClose(false);
    expect(service.dialog()?.title).toBe('First');
    expect(service.open()).toBe(false);

    service.modalHidden();
    await expect(first).resolves.toBe(false);
    expect(service.dialog()?.title).toBe('Second');
    expect(service.open()).toBe(true);

    service.requestClose(true);
    service.modalHidden();
    await expect(second).resolves.toBe(true);
    expect(service.dialog()).toBeNull();

    unregisterHost();
  });

  it('resolves active and queued requests as false when the host is destroyed', async () => {
    const unregisterHost = service.registerHost();
    const active = service.confirm({ message: 'Active request' });
    const queued = service.confirm({ message: 'Queued request' });

    unregisterHost();

    await expect(Promise.all([active, queued])).resolves.toEqual([false, false]);
    expect(service.dialog()).toBeNull();
    expect(service.open()).toBe(false);
  });
});
