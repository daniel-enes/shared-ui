import { InteractivityChecker } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import {
  FlexibleConnectedPositionStrategy,
  Overlay,
  OverlayContainer,
} from '@angular/cdk/overlay';
import type { OverlayRef } from '@angular/cdk/overlay';
import { Component, PLATFORM_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { UiButton } from '../button/button/button';
import { UiModal } from '../modal/modal';
import { UiTooltip } from '../tooltip/tooltip.directive';
import { UiPopover } from './popover.directive';
import type { UiPopoverPosition } from './popover.model';

@Component({
  imports: [UiPopover, UiTooltip, UiButton, UiModal],
  template: `
    <div [attr.data-bs-theme]="theme()">
      <ng-template #interactive>
        <button id="panel-button" type="button">Action</button>
        <a href="#outside">Link</a>
      </ng-template>
      <div id="scroll" style="overflow: auto; height: 100px">
        @if (showTrigger()) {
          <button id="trigger" type="button" aria-label="Details"
            [uiPopover]="content()" [uiPopoverPosition]="position()"
            [(uiPopoverOpen)]="open" [uiPopoverDisabled]="disabled()">
            Details
          </button>
        }
      </div>
      <button id="template-trigger" type="button" [uiPopover]="interactive">Interactive</button>
      <button id="outside" type="button">Outside</button>
      <button id="tooltip" type="button" uiTooltip="Tooltip" [uiTooltipShowDelay]="0">Tooltip</button>
      <ui-button icon="bi bi-info-circle" ariaLabel="Button details"
        uiPopover="Button popover" [(uiPopoverOpen)]="buttonOpen"
        [disabled]="buttonDisabled()" />
      <ui-modal
        [(open)]="modalOpen"
        title="Modal"
        ariaLabel="Modal"
        closeLabel="Close modal"
        [animation]="false"
      >
        <button id="modal-trigger" type="button" [uiPopover]="interactive">Modal details</button>
      </ui-modal>
    </div>
  `,
})
class PopoverTestHost {
  readonly content = signal<string | null>('Extra <strong>text</strong>');
  readonly position = signal<UiPopoverPosition>('top');
  readonly open = signal(false);
  readonly disabled = signal(false);
  readonly showTrigger = signal(true);
  readonly buttonOpen = signal(false);
  readonly buttonDisabled = signal(false);
  readonly modalOpen = signal(false);
  readonly theme = signal('light');
}

describe('UiPopover', () => {
  let fixture: ComponentFixture<PopoverTestHost>;
  let container: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PopoverTestHost] }).compileComponents();
    fixture = TestBed.createComponent(PopoverTestHost);
    container = TestBed.inject(OverlayContainer).getContainerElement();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  function element(selector: string): HTMLElement {
    const result = fixture.nativeElement.querySelector(selector) as HTMLElement | null;
    if (!result) {
      throw new Error(`Missing test element: ${selector}`);
    }
    return result;
  }

  function panel(): HTMLElement | null {
    return document.querySelector<HTMLElement>('.ui-popover__surface');
  }

  function click(selector: string): void {
    element(selector).click();
    fixture.detectChanges();
  }

  it('renders text literally and maintains dialog and trigger associations', () => {
    const trigger = element('#trigger');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.hasAttribute('aria-controls')).toBe(false);

    click('#trigger');

    expect(panel()?.textContent).toContain('Extra <strong>text</strong>');
    expect(panel()?.querySelector('strong')).toBeNull();
    expect(panel()?.getAttribute('role')).toBe('dialog');
    expect(panel()?.hasAttribute('aria-modal')).toBe(false);
    expect(panel()?.getAttribute('aria-labelledby')).toBe(trigger.id);
    expect(trigger.getAttribute('aria-controls')).toBe(panel()?.id);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(panel());

    click('#trigger');
    expect(panel()).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.hasAttribute('aria-controls')).toBe(false);
  });

  it('renders interactive templates and focuses the first tabbable control without trapping Tab', () => {
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isFocusable')
      .mockImplementation(node => node.id === 'panel-button');
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isTabbable')
      .mockImplementation(node => node.id === 'panel-button');
    click('#template-trigger');
    const action = panel()?.querySelector<HTMLButtonElement>('#panel-button');
    const link = panel()?.querySelector<HTMLAnchorElement>('a');
    expect(document.activeElement).toBe(action);
    expect(link?.getAttribute('href')).toBe('#outside');

    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    action?.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(false);
    element('#outside').focus();
    expect(document.activeElement).toBe(element('#outside'));
    expect(panel()).not.toBeNull();
  });

  it('supports external opening and restores focus on programmatic close only from the panel', () => {
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    expect(panel()).not.toBeNull();
    expect(document.activeElement).toBe(panel());
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    expect(document.activeElement).toBe(element('#trigger'));

    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    element('#outside').focus();
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    expect(document.activeElement).toBe(element('#outside'));
  });

  it('closes on Escape and returns focus to the trigger', () => {
    click('#trigger');
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    document.activeElement?.dispatchEvent(escape);
    fixture.detectChanges();
    expect(escape.defaultPrevented).toBe(true);
    expect(panel()).toBeNull();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(document.activeElement).toBe(element('#trigger'));
  });

  it('closes on outside click without taking focus away from the destination', () => {
    click('#trigger');
    const outside = element('#outside');
    outside.focus();
    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    outside.click();
    fixture.detectChanges();
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(outside);
  });

  it('closes and blocks opening when disabled, empty, or the UiButton is disabled', () => {
    click('#trigger');
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(panel()).toBeNull();
    expect(fixture.componentInstance.open()).toBe(false);
    click('#trigger');
    expect(panel()).toBeNull();
    fixture.componentInstance.disabled.set(false);
    fixture.componentInstance.content.set('  ');
    fixture.detectChanges();
    click('#trigger');
    expect(panel()).toBeNull();

    const button = element('ui-button button');
    expect(button.hasAttribute('id')).toBe(false);
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.buttonOpen()).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Button details');
    expect(button.getAttribute('aria-controls')).toBe(panel()?.id);
    expect(panel()?.getAttribute('aria-labelledby')).toBe(button.id);
    fixture.componentInstance.buttonDisabled.set(true);
    fixture.detectChanges();
    expect(panel()).toBeNull();
    expect(fixture.componentInstance.buttonOpen()).toBe(false);
    expect(button.hasAttribute('id')).toBe(false);
  });

  it('opens by the native click generated by touch and toggles on a second activation', () => {
    const trigger = element('#trigger');
    trigger.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    trigger.dispatchEvent(new Event('pointerup', { bubbles: true }));
    trigger.click();
    fixture.detectChanges();
    expect(panel()).not.toBeNull();
    trigger.click();
    fixture.detectChanges();
    expect(panel()).toBeNull();
  });

  it('configures all physical positions, fallbacks and viewport adjustment for LTR and RTL', () => {
    const overlay = TestBed.inject(Overlay);
    const create = overlay.create.bind(overlay);
    const strategies: FlexibleConnectedPositionStrategy[] = [];
    vi.spyOn(overlay, 'create').mockImplementation(config => {
      const ref = create(config);
      const update = ref.updatePositionStrategy.bind(ref);
      vi.spyOn(ref, 'updatePositionStrategy').mockImplementation(strategy => {
        strategies.push(strategy as FlexibleConnectedPositionStrategy);
        update(strategy);
      });
      return ref;
    });
    const direction = TestBed.inject(Directionality);
    const viewportMargin = vi.spyOn(FlexibleConnectedPositionStrategy.prototype, 'withViewportMargin');
    const push = vi.spyOn(FlexibleConnectedPositionStrategy.prototype, 'withPush');

    for (const dir of ['ltr', 'rtl'] as const) {
      direction.valueSignal.set(dir);
      for (const side of ['top', 'bottom', 'left', 'right'] as const) {
        fixture.componentInstance.position.set(side);
        fixture.componentInstance.open.set(true);
        fixture.detectChanges();
        const positions = strategies.at(-1)?.positions;
        expect(positions).toHaveLength(4);
        if (side === 'top' || side === 'bottom') {
          expect(positions?.[0].originY).toBe(side);
        } else {
          expect(positions?.[0].originX).toBe((side === 'left') !== (dir === 'rtl') ? 'start' : 'end');
        }
        fixture.componentInstance.open.set(false);
        fixture.detectChanges();
      }
    }
    expect(viewportMargin).toHaveBeenCalledWith(8);
    expect(push).toHaveBeenCalledWith(true);
    direction.valueSignal.set('ltr');
  });

  it('repositions on scroll of an overflow ancestor without requiring cdkScrollable', () => {
    const overlay = TestBed.inject(Overlay);
    const create = overlay.create.bind(overlay);
    const refs: OverlayRef[] = [];
    vi.spyOn(overlay, 'create').mockImplementation(config => {
      const ref = create(config);
      refs.push(ref);
      return ref;
    });
    click('#trigger');
    const ref = refs[0];
    if (!ref) {
      throw new Error('Popover overlay was not created');
    }
    const update = vi.spyOn(ref, 'updatePosition');
    element('#scroll').dispatchEvent(new Event('scroll'));
    expect(update).toHaveBeenCalled();
    expect(container.querySelector('.ui-popover__surface')).not.toBeNull();
  });

  it('copies and updates the trigger Bootstrap theme on the overlay', async () => {
    click('#trigger');
    const host = panel()?.closest('ui-popover-panel');
    expect(host?.getAttribute('data-bs-theme')).toBe('light');
    fixture.componentInstance.theme.set('dark');
    fixture.detectChanges();
    await Promise.resolve();
    expect(host?.getAttribute('data-bs-theme')).toBe('dark');
  });

  it('keeps the overlay layer raised until both tooltip and popover close', () => {
    vi.useFakeTimers();
    container.style.zIndex = '1200';
    click('#trigger');
    element('#tooltip').dispatchEvent(new Event('pointerenter'));
    fixture.detectChanges();
    vi.advanceTimersByTime(0);
    fixture.detectChanges();
    expect(container.querySelector('[role="tooltip"]')).not.toBeNull();
    expect(container.style.zIndex).toBe('1080');
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    expect(container.style.zIndex).toBe('1080');
    element('#tooltip').dispatchEvent(new Event('pointerleave'));
    vi.advanceTimersByTime(100);
    fixture.detectChanges();
    expect(container.style.zIndex).toBe('1200');
    container.style.zIndex = '';
  });

  it('keeps the layer raised when the tooltip closes first', () => {
    vi.useFakeTimers();
    element('#tooltip').dispatchEvent(new Event('pointerenter'));
    fixture.detectChanges();
    vi.advanceTimersByTime(0);
    fixture.detectChanges();
    click('#trigger');
    element('#tooltip').dispatchEvent(new Event('pointerleave'));
    vi.advanceTimersByTime(100);
    fixture.detectChanges();
    expect(container.querySelector('[role="tooltip"]')).toBeNull();
    expect(container.style.zIndex).toBe('1080');
    fixture.componentInstance.open.set(false);
    fixture.detectChanges();
    expect(container.style.zIndex).toBe('');
  });

  it('keeps the interactive panel in the modal focus context and closes when the modal hides', async () => {
    fixture.componentInstance.modalOpen.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const modal = element('.modal');
    expect(modal.classList).toContain('show');
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isFocusable')
      .mockImplementation(node => node.id === 'panel-button');
    vi.spyOn(TestBed.inject(InteractivityChecker), 'isTabbable')
      .mockImplementation(node => node.id === 'panel-button');
    click('#modal-trigger');
    expect(modal.contains(panel())).toBe(true);
    expect(document.activeElement?.id).toBe('panel-button');
    fixture.componentInstance.modalOpen.set(false);
    fixture.detectChanges();
    expect(panel()).toBeNull();
  });

  it('closes only the popover when Escape is pressed within a modal', async () => {
    fixture.componentInstance.modalOpen.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    click('#modal-trigger');
    panel()?.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'Escape', bubbles: true, cancelable: true,
    }));
    fixture.detectChanges();
    expect(panel()).toBeNull();
    expect(element('.modal').classList).toContain('show');
    expect(document.activeElement).toBe(element('#modal-trigger'));
  });

  it('removes the overlay and releases listeners when the trigger is destroyed', () => {
    const overlay = TestBed.inject(Overlay);
    const create = overlay.create.bind(overlay);
    const refs: OverlayRef[] = [];
    vi.spyOn(overlay, 'create').mockImplementation(config => {
      const ref = create(config);
      refs.push(ref);
      return ref;
    });
    const removeListener = vi.spyOn(document, 'removeEventListener');
    click('#trigger');
    const ref = refs[0];
    if (!ref) {
      throw new Error('Popover overlay was not created');
    }
    const dispose = vi.spyOn(ref, 'dispose');
    fixture.componentInstance.showTrigger.set(false);
    fixture.detectChanges();
    expect(panel()).toBeNull();
    expect(dispose).toHaveBeenCalledOnce();
    expect(removeListener).toHaveBeenCalledWith('keydown', expect.any(Function), true);
    expect(removeListener).toHaveBeenCalledWith('scroll', expect.any(Function), true);
    expect(container.style.zIndex).toBe('');
  });

  it('synchronizes state and releases the layer if the panel is detached externally', () => {
    const overlay = TestBed.inject(Overlay);
    const create = overlay.create.bind(overlay);
    const refs: OverlayRef[] = [];
    vi.spyOn(overlay, 'create').mockImplementation(config => {
      const ref = create(config);
      refs.push(ref);
      return ref;
    });
    click('#trigger');
    refs[0].detach();
    fixture.detectChanges();
    expect(panel()).toBeNull();
    expect(fixture.componentInstance.open()).toBe(false);
    expect(element('#trigger').getAttribute('aria-expanded')).toBe('false');
    expect(container.style.zIndex).toBe('');
  });
});

@Component({
  imports: [UiPopover],
  template: '<button uiPopover="Server" [uiPopoverOpen]="true">Trigger</button>',
})
class ServerPopoverHost {}

describe('UiPopover on the server platform', () => {
  it('does not create an overlay', async () => {
    await TestBed.configureTestingModule({
      imports: [ServerPopoverHost],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    }).compileComponents();
    const fixture = TestBed.createComponent(ServerPopoverHost);
    fixture.detectChanges();
    expect(document.querySelector('.ui-popover__surface')).toBeNull();
    fixture.destroy();
  });
});
