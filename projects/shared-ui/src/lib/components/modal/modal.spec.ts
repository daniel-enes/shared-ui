import { Component, ErrorHandler, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import type {
  UiModalBackdrop,
  UiModalFullscreen,
  UiModalSize,
} from './modal-options.model';

const bootstrapMock = vi.hoisted(() => {
  type Options = {
    backdrop: boolean | 'static';
    keyboard: boolean;
  };

  class MockBootstrapModal {
    static readonly instances: MockBootstrapModal[] = [];

    readonly show: ReturnType<typeof vi.fn>;
    readonly hide = vi.fn();
    readonly dispose = vi.fn();
    readonly fadeClassAtConstruction: boolean;

    constructor(
      readonly element: HTMLElement,
      readonly options: Options,
    ) {
      this.show = vi.fn(() => {
        element.removeAttribute('aria-hidden');
        element.setAttribute('aria-modal', 'true');
      });
      this.fadeClassAtConstruction = element.classList.contains('fade');
      MockBootstrapModal.instances.push(this);
    }
  }

  return { MockBootstrapModal };
});

vi.mock('bootstrap/js/dist/modal', () => ({
  default: bootstrapMock.MockBootstrapModal,
}));

import { UiModal } from './modal';

@Component({
  imports: [UiModal],
  template: `
    <ui-modal
      [open]="open()"
      (openChange)="open.set($event)"
      [title]="title()"
      [ariaLabel]="ariaLabel()"
      [closeLabel]="closeLabel()"
      [size]="size()"
      [centered]="centered()"
      [scrollable]="scrollable()"
      [fullscreen]="fullscreen()"
      [backdrop]="backdrop()"
      [keyboard]="keyboard()"
      [animation]="animation()"
    >
      <p class="projected-body">Projected body</p>
      @if (showFooter()) {
        <div modal-footer>
          <span class="projected-footer">Projected footer</span>
        </div>
      }
    </ui-modal>
  `,
})
class TestHostComponent {
  readonly open = signal(false);
  readonly title = signal('Modal title');
  readonly ariaLabel = signal('Dialog label');
  readonly closeLabel = signal('Close modal');
  readonly size = signal<UiModalSize | undefined>(undefined);
  readonly centered = signal(false);
  readonly scrollable = signal(false);
  readonly fullscreen = signal<UiModalFullscreen>(false);
  readonly backdrop = signal<UiModalBackdrop>(true);
  readonly keyboard = signal(true);
  readonly animation = signal(true);
  readonly showFooter = signal(true);
}

describe('UiModal', () => {
  beforeEach(async () => {
    bootstrapMock.MockBootstrapModal.instances.length = 0;

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();
  });

  async function createFixture() {
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement.querySelector('.modal') as HTMLElement;

    return { fixture, host: fixture.componentInstance, element };
  }

  function lastModal() {
    const modal = bootstrapMock.MockBootstrapModal.instances.at(-1);

    if (!modal) {
      throw new Error('Bootstrap Modal instance was not created');
    }

    return modal;
  }

  function dispatchBootstrapEvent(element: HTMLElement, eventName: string): void {
    element.dispatchEvent(new Event(eventName));
  }

  it('creates a Bootstrap instance when the modal element is available and starts closed', async () => {
    const { fixture, host, element } = await createFixture();
    const modal = lastModal();

    expect(fixture.componentInstance).toBeTruthy();
    expect(modal.element).toBe(element);
    expect(host.open()).toBe(false);
    expect(modal.options).toEqual({ backdrop: true, keyboard: true });
    expect(modal.show).not.toHaveBeenCalled();
    expect(modal.hide).not.toHaveBeenCalled();

    fixture.destroy();
  });

  it('calls show and hide as the Angular open model changes', async () => {
    const { fixture, host } = await createFixture();
    const modal = lastModal();

    host.open.set(true);
    fixture.detectChanges();
    expect(modal.show).toHaveBeenCalledTimes(1);

    host.open.set(false);
    fixture.detectChanges();
    expect(modal.hide).toHaveBeenCalledTimes(1);

    fixture.destroy();
  });

  it('synchronizes open to false on hidden without creating a feedback loop', async () => {
    const { fixture, host, element } = await createFixture();
    const modal = lastModal();

    host.open.set(true);
    fixture.detectChanges();
    dispatchBootstrapEvent(element, 'show.bs.modal');
    dispatchBootstrapEvent(element, 'hidden.bs.modal');
    fixture.detectChanges();

    expect(host.open()).toBe(false);
    expect(modal.show).toHaveBeenCalledTimes(1);
    expect(modal.hide).toHaveBeenCalledTimes(1);
    expect(bootstrapMock.MockBootstrapModal.instances).toHaveLength(1);

    fixture.destroy();
  });

  it('applies Bootstrap size, layout, and fullscreen classes', async () => {
    const { fixture, host, element } = await createFixture();
    const dialog = element.querySelector('.modal-dialog') as HTMLElement;
    const sizeClasses = ['modal-sm', 'modal-lg', 'modal-xl'];

    expect(sizeClasses.some(className => dialog.classList.contains(className))).toBe(false);

    for (const [size, expectedClass] of [
      ['sm', 'modal-sm'],
      ['lg', 'modal-lg'],
      ['xl', 'modal-xl'],
    ] as const) {
      host.size.set(size);
      fixture.detectChanges();
      expect(dialog.classList.contains(expectedClass)).toBe(true);
      expect(sizeClasses.filter(className => dialog.classList.contains(className))).toEqual([
        expectedClass,
      ]);
    }

    host.size.set(undefined);
    host.centered.set(true);
    host.scrollable.set(true);
    fixture.detectChanges();

    expect(sizeClasses.some(className => dialog.classList.contains(className))).toBe(false);
    expect(dialog.classList).toContain('modal-dialog-centered');
    expect(dialog.classList).toContain('modal-dialog-scrollable');

    const fullscreenClasses = [
      'modal-fullscreen',
      'modal-fullscreen-sm-down',
      'modal-fullscreen-md-down',
      'modal-fullscreen-lg-down',
      'modal-fullscreen-xl-down',
      'modal-fullscreen-xxl-down',
    ];
    const fullscreenModes: Array<[UiModalFullscreen, string]> = [
      [true, 'modal-fullscreen'],
      ['sm-down', 'modal-fullscreen-sm-down'],
      ['md-down', 'modal-fullscreen-md-down'],
      ['lg-down', 'modal-fullscreen-lg-down'],
      ['xl-down', 'modal-fullscreen-xl-down'],
      ['xxl-down', 'modal-fullscreen-xxl-down'],
    ];

    for (const [mode, expectedClass] of fullscreenModes) {
      host.fullscreen.set(mode);
      fixture.detectChanges();
      expect(dialog.classList.contains(expectedClass)).toBe(true);
      expect(
        fullscreenClasses.filter(className => dialog.classList.contains(className)),
      ).toEqual([expectedClass]);
    }

    host.fullscreen.set(false);
    fixture.detectChanges();
    expect(
      fullscreenClasses.some(className => dialog.classList.contains(className)),
    ).toBe(false);

    fixture.destroy();
  });

  it('passes backdrop and keyboard options to the Bootstrap constructor', async () => {
    const { fixture, host } = await createFixture();
    const backdrops: UiModalBackdrop[] = [true, false, 'static'];

    for (const backdrop of backdrops) {
      host.backdrop.set(backdrop);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(lastModal().options.backdrop).toBe(backdrop);
    }

    host.keyboard.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(lastModal().options.keyboard).toBe(false);

    fixture.destroy();
  });

  it('synchronizes the fade class before constructing Bootstrap and applies animation changes', async () => {
    const { fixture, host, element } = await createFixture();

    expect(element.classList).toContain('fade');
    expect(lastModal().fadeClassAtConstruction).toBe(true);

    host.animation.set(false);
    fixture.detectChanges();

    expect(element.classList).not.toContain('fade');
    expect(lastModal().fadeClassAtConstruction).toBe(false);

    host.animation.set(true);
    fixture.detectChanges();

    expect(element.classList).toContain('fade');
    expect(lastModal().fadeClassAtConstruction).toBe(true);

    fixture.destroy();
  });

  it('defers instance-option changes while open until the modal is hidden', async () => {
    const { fixture, host, element } = await createFixture();
    const initialModal = lastModal();

    host.open.set(true);
    fixture.detectChanges();
    dispatchBootstrapEvent(element, 'show.bs.modal');

    host.backdrop.set('static');
    host.keyboard.set(false);
    host.animation.set(false);
    fixture.detectChanges();

    expect(bootstrapMock.MockBootstrapModal.instances).toHaveLength(1);
    expect(initialModal.dispose).not.toHaveBeenCalled();
    expect(initialModal.options).toEqual({ backdrop: true, keyboard: true });
    expect(element.classList).toContain('fade');

    host.open.set(false);
    fixture.detectChanges();
    dispatchBootstrapEvent(element, 'hidden.bs.modal');
    fixture.detectChanges();

    expect(bootstrapMock.MockBootstrapModal.instances).toHaveLength(2);
    expect(initialModal.dispose).toHaveBeenCalledTimes(1);
    expect(lastModal().options).toEqual({ backdrop: 'static', keyboard: false });
    expect(element.classList).not.toContain('fade');

    host.open.set(true);
    fixture.detectChanges();
    expect(lastModal().show).toHaveBeenCalledTimes(1);

    host.open.set(false);
    fixture.detectChanges();
    fixture.destroy();
  });

  it('renders title, accessible attributes, and projected body and footer content', async () => {
    const { fixture, host, element } = await createFixture();
    host.ariaLabel.set('');
    fixture.detectChanges();
    const title = element.querySelector('.modal-title') as HTMLElement;
    const closeButton = element.querySelector('.btn-close') as HTMLButtonElement;

    expect(title.textContent).toContain('Modal title');
    expect(element.getAttribute('role')).toBe('dialog');
    expect(element.getAttribute('aria-hidden')).toBe('true');
    expect(element.getAttribute('aria-labelledby')).toBe(title.id);
    expect(element.getAttribute('aria-label')).toBeNull();
    expect(closeButton.getAttribute('aria-label')).toBe('Close modal');
    expect(element.querySelector('.modal-body .projected-body')?.textContent).toContain(
      'Projected body',
    );
    expect(element.querySelector('.modal-footer .projected-footer')?.textContent).toContain(
      'Projected footer',
    );

    host.open.set(true);
    fixture.detectChanges();
    expect(element.getAttribute('aria-modal')).toBe('true');

    fixture.destroy();
  });

  it('uses ariaLabel as the accessible name when the title is empty', async () => {
    const { fixture, host, element } = await createFixture();

    host.title.set('');
    fixture.detectChanges();

    expect(element.querySelector('.modal-title')).toBeNull();
    expect(element.getAttribute('aria-labelledby')).toBeNull();
    expect(element.getAttribute('aria-label')).toBe('Dialog label');

    host.open.set(true);
    fixture.detectChanges();
    expect(lastModal().show).toHaveBeenCalledTimes(1);

    host.showFooter.set(false);
    fixture.detectChanges();
    expect(element.querySelector('.modal-footer .projected-footer')).toBeNull();

    fixture.destroy();
  });

  it('reports an error and does not open when both accessible names are empty', async () => {
    const { fixture, host } = await createFixture();
    const handleError = vi
      .spyOn(TestBed.inject(ErrorHandler), 'handleError')
      .mockImplementation(() => {});

    host.title.set('');
    host.ariaLabel.set('');
    host.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();

    expect(handleError).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'UiModal requires a non-empty title or ariaLabel before it can be opened.',
      }),
    );
    expect(lastModal().show).not.toHaveBeenCalled();

    fixture.destroy();
  });

  it('closes through the header button and updates the Angular model', async () => {
    const { fixture, host, element } = await createFixture();
    const modal = lastModal();

    host.open.set(true);
    fixture.detectChanges();
    dispatchBootstrapEvent(element, 'show.bs.modal');

    (element.querySelector('.btn-close') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(host.open()).toBe(false);
    expect(modal.hide).toHaveBeenCalledTimes(1);

    dispatchBootstrapEvent(element, 'hidden.bs.modal');
    fixture.detectChanges();
    fixture.destroy();
  });

  it('removes component listeners on destruction and disposes after Bootstrap hides', async () => {
    const { fixture, host, element } = await createFixture();
    const modal = lastModal();
    const removeListener = vi.spyOn(element, 'removeEventListener');

    host.open.set(true);
    fixture.detectChanges();
    dispatchBootstrapEvent(element, 'show.bs.modal');

    fixture.destroy();
    expect(modal.hide).toHaveBeenCalledTimes(1);
    expect(modal.dispose).not.toHaveBeenCalled();
    expect(removeListener).toHaveBeenCalledWith('show.bs.modal', expect.any(Function));
    expect(removeListener).toHaveBeenCalledWith('hidden.bs.modal', expect.any(Function));

    dispatchBootstrapEvent(element, 'shown.bs.modal');
    expect(modal.hide).toHaveBeenCalledTimes(2);

    dispatchBootstrapEvent(element, 'hidden.bs.modal');
    expect(modal.dispose).toHaveBeenCalledTimes(1);
    expect(host.open()).toBe(true);

    dispatchBootstrapEvent(element, 'shown.bs.modal');
    dispatchBootstrapEvent(element, 'hidden.bs.modal');
    dispatchBootstrapEvent(element, 'show.bs.modal');
    expect(modal.hide).toHaveBeenCalledTimes(2);
    expect(modal.dispose).toHaveBeenCalledTimes(1);
    expect(host.open()).toBe(true);

    host.open.set(true);
    expect(modal.show).toHaveBeenCalledTimes(1);
  });
});
