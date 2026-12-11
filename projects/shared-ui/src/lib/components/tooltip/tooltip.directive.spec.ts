import { Component, PLATFORM_ID, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Directionality } from '@angular/cdk/bidi';
import {
  FlexibleConnectedPositionStrategy,
  Overlay,
  OverlayContainer,
} from '@angular/cdk/overlay';
import type { ConnectedPosition, OverlayRef } from '@angular/cdk/overlay';
import { UiButton } from '../button/button/button';
import { UiButtonLink } from '../button/button-link/button-link';
import { UiTooltip } from './tooltip.directive';
import type { UiTooltipPosition } from './tooltip.model';
import { vi } from 'vitest';

@Component({
  imports: [UiTooltip, UiButton, UiButtonLink],
  template: `
    <ng-template #customContent>
      <span class="custom-tooltip-content">Template information</span>
    </ng-template>

    <span id="existing-description">Existing description</span>
    <button
      id="native-trigger"
      uiTooltip="Native tooltip content"
      [uiTooltipPosition]="position()"
      [uiTooltipShowDelay]="showDelay()"
      [uiTooltipHideDelay]="hideDelay()"
      [uiTooltipDisabled]="disabled()"
      aria-describedby="existing-description"
      title="Native title"
    >
      Native trigger
    </button>
    <button
      id="template-trigger"
      [uiTooltip]="customContent"
      [uiTooltipShowDelay]="showDelay()"
    >
      Template trigger
    </button>
    <button id="second-trigger" uiTooltip="Second tooltip">Second trigger</button>

    <ui-button
      ariaLabel="Remove record"
      [ariaDescribedBy]="'button-description'"
      uiTooltip="Button tooltip content"
      [uiTooltipShowDelay]="0"
      title="Native button title"
    />
    <ui-button-link
      routerLink="/"
      ariaLabel="Open record"
      [ariaDescribedBy]="'link-description'"
      uiTooltip="Link tooltip content"
      [uiTooltipShowDelay]="0"
      title="Native link title"
    />
  `,
})
class TooltipTestHost {
  readonly position = signal<UiTooltipPosition>('top');
  readonly showDelay = signal(300);
  readonly hideDelay = signal(100);
  readonly disabled = signal(false);
}

const activeFixtures = new Set<ComponentFixture<TooltipTestHost>>();

describe('UiTooltip', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TooltipTestHost],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    for (const fixture of activeFixtures) {
      if (!fixture.componentRef.hostView.destroyed) {
        fixture.destroy();
      }
    }
    activeFixtures.clear();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  function createFixture() {
    const fixture = TestBed.createComponent(TooltipTestHost);
    activeFixtures.add(fixture);
    fixture.detectChanges();
    return fixture;
  }

  function pointerEvent(type: string, pointerType = 'mouse'): Event {
    const event = new Event(type, { bubbles: true });
    Object.defineProperty(event, 'pointerType', { value: pointerType });
    return event;
  }

  function enter(element: HTMLElement, fixture: ReturnType<typeof createFixture>): void {
    element.dispatchEvent(pointerEvent('pointerenter'));
    fixture.detectChanges();
  }

  function leave(element: HTMLElement, fixture: ReturnType<typeof createFixture>): void {
    element.dispatchEvent(pointerEvent('pointerleave'));
    fixture.detectChanges();
  }

  function advance(fixture: ReturnType<typeof createFixture>, milliseconds: number): void {
    vi.advanceTimersByTime(milliseconds);
    fixture.detectChanges();
  }

  function tooltipPanels(): NodeListOf<HTMLElement> {
    return TestBed.inject(OverlayContainer)
      .getContainerElement()
      .querySelectorAll<HTMLElement>('[role="tooltip"]');
  }

  it('renders string content in a uniquely identified tooltip and links it with aria-describedby', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;

    enter(trigger, fixture);
    advance(fixture, 300);

    const tooltip = tooltipPanels()[0];
    const describedBy = trigger
      .getAttribute('aria-describedby')
      ?.split(/\s+/);

    expect(tooltip.textContent).toContain('Native tooltip content');
    expect(tooltip.getAttribute('id')).toBeTruthy();
    expect(tooltip.getAttribute('id')).not.toBe('existing-description');
    expect(describedBy).toContain('existing-description');
    expect(describedBy).toContain(tooltip.getAttribute('id'));
    expect(tooltip.getAttribute('role')).toBe('tooltip');

    fixture.destroy();
  });

  it('honors configured opening and closing delays', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;
    fixture.componentInstance.showDelay.set(500);
    fixture.componentInstance.hideDelay.set(250);
    fixture.detectChanges();

    enter(trigger, fixture);
    advance(fixture, 499);
    expect(tooltipPanels()).toHaveLength(0);
    advance(fixture, 1);
    expect(tooltipPanels()).toHaveLength(1);

    leave(trigger, fixture);
    advance(fixture, 249);
    expect(tooltipPanels()).toHaveLength(1);
    advance(fixture, 1);
    expect(tooltipPanels()).toHaveLength(0);

    fixture.destroy();
  });

  it('renders non-interactive TemplateRef content', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#template-trigger',
    ) as HTMLButtonElement;

    fixture.componentInstance.showDelay.set(0);
    fixture.detectChanges();
    enter(trigger, fixture);
    advance(fixture, 0);

    expect(tooltipPanels()).toHaveLength(1);
    expect(
      tooltipPanels()[0].querySelector('.custom-tooltip-content')?.textContent,
    ).toContain('Template information');

    fixture.destroy();
  });

  it('tries the requested placement before the other supported placements', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const overlay = TestBed.inject(Overlay);
    const originalCreate = overlay.create.bind(overlay);
    let createdOverlay: OverlayRef | null = null;
    const appliedStrategies: FlexibleConnectedPositionStrategy[] = [];
    vi.spyOn(overlay, 'create').mockImplementation(config => {
      createdOverlay = originalCreate(config);
      const updatePositionStrategy =
        createdOverlay.updatePositionStrategy.bind(createdOverlay);
      vi.spyOn(createdOverlay, 'updatePositionStrategy').mockImplementation(strategy => {
        appliedStrategies.push(strategy as FlexibleConnectedPositionStrategy);
        updatePositionStrategy(strategy);
      });
      return createdOverlay;
    });

    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;
    fixture.componentInstance.showDelay.set(0);

    const expectedAnchors: Record<
      'ltr' | 'rtl',
      Record<UiTooltipPosition, Pick<ConnectedPosition, 'originX' | 'originY'>>
    > = {
      ltr: {
        top: { originX: 'center', originY: 'top' },
        bottom: { originX: 'center', originY: 'bottom' },
        left: { originX: 'start', originY: 'center' },
        right: { originX: 'end', originY: 'center' },
      },
      rtl: {
        top: { originX: 'center', originY: 'top' },
        bottom: { originX: 'center', originY: 'bottom' },
        left: { originX: 'end', originY: 'center' },
        right: { originX: 'start', originY: 'center' },
      },
    };
    const directionality = TestBed.inject(Directionality);

    for (const direction of ['ltr', 'rtl'] as const) {
      directionality.valueSignal.set(direction);

      for (const position of ['top', 'bottom', 'left', 'right'] as const) {
        fixture.componentInstance.position.set(position);
        fixture.detectChanges();
        enter(trigger, fixture);
        advance(fixture, 0);

        expect(createdOverlay).toBeTruthy();
        const positionStrategy =
          appliedStrategies[appliedStrategies.length - 1];
        expect(positionStrategy.positions[0]).toMatchObject(
          expectedAnchors[direction][position],
        );
        expect(positionStrategy.positions).toHaveLength(4);

        leave(trigger, fixture);
        advance(fixture, 100);
      }
    }

    directionality.valueSignal.set('ltr');
    fixture.destroy();
  });

  it('opens immediately on keyboard focus and associates its description without the hover delay', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;
    fixture.componentInstance.showDelay.set(1000);
    fixture.detectChanges();

    document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }),
    );
    trigger.focus();
    fixture.detectChanges();

    expect(tooltipPanels()).toHaveLength(1);
    const tooltipId = tooltipPanels()[0].id;
    expect(trigger.getAttribute('aria-describedby')?.split(/\s+/)).toContain(
      'existing-description',
    );
    expect(trigger.getAttribute('aria-describedby')?.split(/\s+/)).toContain(
      tooltipId,
    );

    document.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      }),
    );
    fixture.detectChanges();
    expect(tooltipPanels()).toHaveLength(0);
    expect(trigger.getAttribute('aria-describedby')).toBe(
      'existing-description',
    );
    advance(fixture, 1200);
    expect(tooltipPanels()).toHaveLength(0);

    trigger.blur();
    fixture.detectChanges();
    advance(fixture, 100);
    expect(tooltipPanels()).toHaveLength(0);

    fixture.destroy();
  });

  it('cancels a pending pointer tooltip on Escape without consuming the key event', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;

    enter(trigger, fixture);
    advance(fixture, 100);
    expect(tooltipPanels()).toHaveLength(0);

    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(escape);
    fixture.detectChanges();
    expect(escape.defaultPrevented).toBe(false);

    advance(fixture, 1000);
    expect(tooltipPanels()).toHaveLength(0);

    leave(trigger, fixture);
    enter(trigger, fixture);
    advance(fixture, 300);
    expect(tooltipPanels()).toHaveLength(1);

    fixture.destroy();
  });

  it('keeps the tooltip open while the pointer moves from the trigger to the panel', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;

    fixture.componentInstance.showDelay.set(0);
    fixture.detectChanges();
    enter(trigger, fixture);
    advance(fixture, 0);

    const panel = tooltipPanels()[0];
    leave(trigger, fixture);
    panel.dispatchEvent(pointerEvent('pointerenter'));
    fixture.detectChanges();
    advance(fixture, 100);

    expect(tooltipPanels()).toHaveLength(1);

    panel.dispatchEvent(pointerEvent('pointerleave'));
    fixture.detectChanges();
    advance(fixture, 100);
    expect(tooltipPanels()).toHaveLength(0);

    fixture.destroy();
  });

  it('closes on Escape without reopening until the active interaction ends', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;

    fixture.componentInstance.showDelay.set(0);
    fixture.detectChanges();
    enter(trigger, fixture);
    advance(fixture, 0);

    document.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      }),
    );
    fixture.detectChanges();
    expect(tooltipPanels()).toHaveLength(0);

    advance(fixture, 1000);
    expect(tooltipPanels()).toHaveLength(0);

    leave(trigger, fixture);
    enter(trigger, fixture);
    advance(fixture, 0);
    expect(tooltipPanels()).toHaveLength(1);

    fixture.destroy();
  });

  it('preserves existing descriptions and title while closing or disabling', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;

    expect(trigger.getAttribute('title')).toBeNull();
    enter(trigger, fixture);
    advance(fixture, 300);

    const tooltipId = tooltipPanels()[0].id;
    expect(trigger.getAttribute('aria-describedby')).toContain(tooltipId);

    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();

    expect(tooltipPanels()).toHaveLength(0);
    expect(trigger.getAttribute('aria-describedby')).toBe(
      'existing-description',
    );
    expect(trigger.getAttribute('title')).toBe('Native title');

    fixture.destroy();
  });

  it('does not open for touch pointer events or prevent activation', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;
    const click = vi.fn();
    trigger.addEventListener('click', click);

    trigger.dispatchEvent(pointerEvent('pointerenter', 'touch'));
    fixture.detectChanges();
    advance(fixture, 1000);
    trigger.click();

    expect(tooltipPanels()).toHaveLength(0);
    expect(click).toHaveBeenCalledOnce();

    fixture.destroy();
  });

  it('generates distinct IDs and integrates with UiButton and UiButtonLink', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const button = fixture.nativeElement.querySelector(
      'ui-button button',
    ) as HTMLButtonElement;
    const link = fixture.nativeElement.querySelector(
      'ui-button-link a',
    ) as HTMLAnchorElement;

    expect(button.getAttribute('aria-label')).toBe('Remove record');
    expect(button.getAttribute('aria-describedby')).toBe('button-description');
    expect(button.getAttribute('title')).toBeNull();
    expect(link.getAttribute('aria-label')).toBe('Open record');
    expect(link.getAttribute('aria-describedby')).toBe('link-description');
    expect(link.getAttribute('title')).toBeNull();

    enter(button, fixture);
    advance(fixture, 0);
    enter(link, fixture);
    advance(fixture, 0);

    const ids = Array.from(tooltipPanels(), panel => panel.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
    expect(button.getAttribute('aria-describedby')).toContain(ids[0]);
    expect(link.getAttribute('aria-describedby')).toContain(ids[1]);

    fixture.destroy();
  });

  it('raises the CDK overlay layer above Bootstrap while open and restores it when closed', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const overlayContainer = TestBed.inject(OverlayContainer).getContainerElement();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;
    fixture.componentInstance.showDelay.set(0);
    fixture.detectChanges();

    enter(trigger, fixture);
    advance(fixture, 0);
    expect(overlayContainer.style.zIndex).toBe('1080');

    leave(trigger, fixture);
    advance(fixture, 100);
    expect(overlayContainer.style.zIndex).toBe('');

    fixture.destroy();
  });

  it('clears pending timers, document listeners, and overlay DOM when destroyed', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;
    const addDocumentListener = vi.spyOn(document, 'addEventListener');
    const removeDocumentListener = vi.spyOn(document, 'removeEventListener');
    const overlayContainer = TestBed.inject(OverlayContainer).getContainerElement();
    fixture.componentInstance.showDelay.set(1000);
    fixture.detectChanges();

    enter(trigger, fixture);
    advance(fixture, 10);
    fixture.destroy();
    vi.advanceTimersByTime(2000);

    const registeredListeners = addDocumentListener.mock.calls.filter(
      ([eventName]) => eventName === 'keydown',
    );
    const removedListeners = removeDocumentListener.mock.calls.filter(
      ([eventName]) => eventName === 'keydown',
    );
    expect(registeredListeners.length).toBeGreaterThan(0);
    for (const listener of registeredListeners) {
      expect(removedListeners).toContainEqual(listener);
    }
    expect(overlayContainer.querySelector('.ui-tooltip-overlay-pane')).toBeNull();

    addDocumentListener.mockRestore();
    removeDocumentListener.mockRestore();
  });

  it('removes its document Escape listener when an open tooltip is destroyed', () => {
    vi.useFakeTimers();
    const fixture = createFixture();
    const trigger = fixture.nativeElement.querySelector(
      '#native-trigger',
    ) as HTMLButtonElement;
    fixture.componentInstance.showDelay.set(0);
    fixture.detectChanges();
    const removeDocumentListener = vi.spyOn(document, 'removeEventListener');

    enter(trigger, fixture);
    advance(fixture, 0);
    fixture.destroy();

    expect(removeDocumentListener).toHaveBeenCalledWith(
      'keydown',
      expect.any(Function),
      true,
    );
    expect(document.querySelector('.ui-tooltip-overlay-pane')).toBeNull();
    removeDocumentListener.mockRestore();
  });
});

@Component({
  imports: [UiTooltip],
  template: `<button uiTooltip="Server-safe tooltip">Trigger</button>`,
})
class ServerTooltipHost {}

describe('UiTooltip on the server platform', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServerTooltipHost],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    }).compileComponents();
  });

  it('does not create an overlay or access browser interaction APIs', () => {
    const fixture = TestBed.createComponent(ServerTooltipHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    trigger.dispatchEvent(new Event('pointerenter'));
    fixture.detectChanges();

    expect(document.querySelector('.ui-tooltip-overlay-pane')).toBeNull();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    fixture.destroy();
  });
});
