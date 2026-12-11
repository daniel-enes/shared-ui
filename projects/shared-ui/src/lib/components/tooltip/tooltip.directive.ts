import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  booleanAttribute,
  computed,
  Directive,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  numberAttribute,
  PLATFORM_ID,
  Renderer2,
  signal,
  untracked,
  ViewContainerRef,
} from '@angular/core';
import type {
  ConnectedPosition,
  FlexibleConnectedPositionStrategy,
  OverlayRef,
} from '@angular/cdk/overlay';
import { Directionality } from '@angular/cdk/bidi';
import { FocusMonitor } from '@angular/cdk/a11y';
import { Overlay } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import type { ComponentRef } from '@angular/core';
import { UniqueIdService } from '../../forms/services/unique-id.service';
import { UiOverlayLayer } from '../overlay/overlay-layer.service';
import { UiTooltipPanel } from './tooltip-panel';
import type { UiTooltipContent, UiTooltipPosition } from './tooltip.model';

const DEFAULT_SHOW_DELAY = 300;
const DEFAULT_HIDE_DELAY = 100;
const VIEWPORT_MARGIN = 8;

const TOOLTIP_POSITIONS: Record<UiTooltipPosition, ConnectedPosition> = {
  top: {
    originX: 'center',
    originY: 'top',
    overlayX: 'center',
    overlayY: 'bottom',
    offsetY: -8,
  },
  bottom: {
    originX: 'center',
    originY: 'bottom',
    overlayX: 'center',
    overlayY: 'top',
    offsetY: 8,
  },
  left: {
    originX: 'start',
    originY: 'center',
    overlayX: 'end',
    overlayY: 'center',
    offsetX: -8,
  },
  right: {
    originX: 'end',
    originY: 'center',
    overlayX: 'start',
    overlayY: 'center',
    offsetX: 8,
  },
};

const POSITION_FALLBACKS: Record<UiTooltipPosition, UiTooltipPosition[]> = {
  top: ['bottom', 'right', 'left'],
  bottom: ['top', 'right', 'left'],
  left: ['right', 'top', 'bottom'],
  right: ['left', 'top', 'bottom'],
};

@Directive({
  selector: '[uiTooltip]:not(ui-button):not(ui-button-link)',
  exportAs: 'uiTooltip',
  host: {
    '(pointerenter)': 'onPointerEnter($event)',
    '(pointerleave)': 'onPointerLeave()',
    '[attr.aria-describedby]': 'resolvedDescribedBy()',
    '[attr.title]': 'resolvedTitle()',
  },
})
export class UiTooltip {
  readonly uiTooltip = input<UiTooltipContent | null>(null);
  readonly uiTooltipPosition = input<UiTooltipPosition>('top');
  readonly uiTooltipShowDelay = input(DEFAULT_SHOW_DELAY, {
    transform: numberAttribute,
  });
  readonly uiTooltipHideDelay = input(DEFAULT_HIDE_DELAY, {
    transform: numberAttribute,
  });
  readonly uiTooltipDisabled = input(false, { transform: booleanAttribute });
  readonly ariaDescribedBy = input('', { alias: 'aria-describedby' });
  readonly sourceTitle = input('', { alias: 'title' });

  protected readonly isOpen = signal(false);
  protected readonly tooltipId = inject(UniqueIdService).generate('tooltip');
  protected readonly resolvedDescribedBy = computed(() => {
    const ids = this.ariaDescribedBy()
      .split(/\s+/)
      .filter(Boolean);

    if (this.isOpen()) {
      ids.push(this.tooltipId);
    }

    return [...new Set(ids)].join(' ') || null;
  });
  protected readonly resolvedTitle = computed(() =>
    this.hasUsableContent() && !this.uiTooltipDisabled()
      ? null
      : this.sourceTitle() || null,
  );

  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly hostElement = inject(ElementRef<HTMLElement>);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly directionality = inject(Directionality);
  private readonly focusMonitor = inject(FocusMonitor);
  private readonly overlay = inject(Overlay);
  private readonly renderer = inject(Renderer2);
  private readonly overlayLayer = inject(UiOverlayLayer);

  private overlayRef: OverlayRef | null = null;
  private panelRef: ComponentRef<UiTooltipPanel> | null = null;
  private panelListenerCleanups: Array<() => void> = [];
  private removeEscapeListener: (() => void) | null = null;
  private releaseOverlayLayer: (() => void) | null = null;
  private showTimer: ReturnType<typeof setTimeout> | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private pointerOverTrigger = false;
  private pointerOverPanel = false;
  private keyboardFocused = false;
  private dismissed = false;
  private destroyed = false;

  private readonly onDocumentKeydown = (event: KeyboardEvent): void => {
    if (this.destroyed || event.key !== 'Escape') {
      return;
    }

    if (this.isOpen()) {
      event.preventDefault();
      event.stopPropagation();
      this.dismissed = true;
      this.closeImmediately();
      return;
    }

    if (this.showTimer !== null) {
      this.dismissed = true;
      this.clearShowTimer();
      this.stopListeningForEscape();
    }
  };

  constructor() {
    effect(onCleanup => {
      if (!this.browser || !this.hasUsableContent() || this.uiTooltipDisabled()) {
        this.keyboardFocused = false;
        untracked(() => this.updateVisibility());
        return;
      }

      const element = this.hostElement.nativeElement;
      const focusSubscription = this.focusMonitor
        .monitor(element, true)
        .subscribe(origin => {
          this.keyboardFocused = origin === 'keyboard' || origin === 'program';
          this.updateVisibility();
        });

      onCleanup(() => {
        focusSubscription.unsubscribe();
        this.focusMonitor.stopMonitoring(element);
        this.keyboardFocused = false;
        untracked(() => this.updateVisibility());
      });
    });

    effect(() => {
      const content = this.uiTooltip();
      const disabled = this.uiTooltipDisabled();
      const position = this.uiTooltipPosition();
      const direction = this.directionality.value;

      untracked(() => {
        if (!this.browser || disabled || !this.hasUsableContent(content)) {
          this.closeImmediately();
          return;
        }

        if (this.overlayRef && this.isOpen()) {
          this.overlayRef.updatePositionStrategy(
            this.createPositionStrategy(position, direction),
          );
          this.panelRef?.setInput('content', content);
        }

        this.updateVisibility();
      });
    });

    inject(DestroyRef).onDestroy(() => this.destroy());
  }

  protected onPointerEnter(event: PointerEvent): void {
    if (!this.browser || event.pointerType === 'touch' || !this.canShow()) {
      return;
    }

    if (!this.hasActiveInteraction()) {
      this.dismissed = false;
    }

    this.pointerOverTrigger = true;
    this.updateVisibility();
  }

  protected onPointerLeave(): void {
    this.pointerOverTrigger = false;
    this.updateVisibility();
  }

  private readonly onPanelPointerEnter = (): void => {
    this.pointerOverPanel = true;
    this.updateVisibility();
  };

  private readonly onPanelPointerLeave = (): void => {
    this.pointerOverPanel = false;
    this.updateVisibility();
  };

  private canShow(): boolean {
    return (
      this.browser &&
      !this.destroyed &&
      !this.uiTooltipDisabled() &&
      this.hasUsableContent()
    );
  }

  private hasUsableContent(content = this.uiTooltip()): content is UiTooltipContent {
    return typeof content === 'string'
      ? content.trim().length > 0
      : content !== null;
  }

  private hasActiveInteraction(): boolean {
    return (
      this.pointerOverTrigger ||
      this.pointerOverPanel ||
      this.keyboardFocused
    );
  }

  private updateVisibility(): void {
    if (this.destroyed) {
      return;
    }

    if (!this.canShow()) {
      this.closeImmediately();
      return;
    }

    if (this.hasActiveInteraction()) {
      this.clearHideTimer();

      if (this.keyboardFocused) {
        this.clearShowTimer();
        this.openNow();
      } else if (!this.dismissed) {
        this.scheduleOpen();
      }

      return;
    }

    this.dismissed = false;
    this.clearShowTimer();

    if (this.isOpen()) {
      this.scheduleClose();
    } else {
      this.stopListeningForEscape();
    }
  }

  private scheduleOpen(): void {
    if (this.destroyed || this.isOpen() || this.showTimer !== null) {
      return;
    }

    this.listenForEscape();
    const delay = this.readDelay(this.uiTooltipShowDelay(), DEFAULT_SHOW_DELAY);
    this.showTimer = setTimeout(() => {
      this.showTimer = null;

      if (
        !this.destroyed &&
        this.hasActiveInteraction() &&
        !this.dismissed &&
        this.canShow()
      ) {
        this.openNow();
      }
    }, delay);
  }

  private scheduleClose(): void {
    if (this.destroyed || this.hideTimer !== null) {
      return;
    }

    const delay = this.readDelay(this.uiTooltipHideDelay(), DEFAULT_HIDE_DELAY);
    this.hideTimer = setTimeout(() => {
      this.hideTimer = null;

      if (!this.destroyed && !this.hasActiveInteraction()) {
        this.closeImmediately();
      }
    }, delay);
  }

  private openNow(): void {
    if (this.destroyed || this.isOpen() || !this.canShow() || this.dismissed) {
      return;
    }

    const content = this.uiTooltip();
    if (!content) {
      return;
    }

    const overlayRef = this.ensureOverlay();
    this.releaseOverlayLayer ??= this.overlayLayer.acquire();

    try {
      overlayRef.updatePositionStrategy(
        this.createPositionStrategy(this.uiTooltipPosition()),
      );

      if (!overlayRef.hasAttached()) {
        const panelRef = overlayRef.attach(
          new ComponentPortal(UiTooltipPanel, this.viewContainerRef),
        );
        panelRef.setInput('tooltipId', this.tooltipId);
        panelRef.setInput('content', content);
        this.panelRef = panelRef;
        this.listenToPanel(panelRef.location.nativeElement);
      }

      overlayRef.updatePosition();
      this.listenForEscape();
      this.isOpen.set(true);
    } catch (error) {
      this.closeImmediately();
      throw error;
    }
  }

  private ensureOverlay(): OverlayRef {
    if (!this.overlayRef) {
      this.overlayRef = this.overlay.create({
        positionStrategy: this.createPositionStrategy(),
        scrollStrategy: this.overlay.scrollStrategies.reposition(),
        panelClass: 'ui-tooltip-overlay-pane',
        maxWidth: 'calc(100vw - 16px)',
        hasBackdrop: false,
      });
    }

    return this.overlayRef;
  }

  private createPositionStrategy(
    preferredPosition = this.uiTooltipPosition(),
    direction = this.directionality.value,
  ): FlexibleConnectedPositionStrategy {
    const positionFor = (position: UiTooltipPosition): ConnectedPosition => {
      const anchors = TOOLTIP_POSITIONS[position];
      if (position === 'top' || position === 'bottom') {
        return anchors;
      }

      const originIsStart =
        (position === 'left') !== (direction === 'rtl');

      return {
        ...anchors,
        originX: originIsStart ? 'start' : 'end',
        overlayX: originIsStart ? 'end' : 'start',
      };
    };
    const positions = [
      positionFor(preferredPosition),
      ...POSITION_FALLBACKS[preferredPosition].map(positionFor),
    ];

    return this.overlay
      .position()
      .flexibleConnectedTo(this.hostElement.nativeElement)
      .withPositions(positions)
      .withViewportMargin(VIEWPORT_MARGIN)
      .withFlexibleDimensions(false)
      .withPush(true);
  }

  private listenToPanel(panelElement: HTMLElement): void {
    this.panelListenerCleanups = [
      this.renderer.listen(
        panelElement,
        'pointerenter',
        this.onPanelPointerEnter,
      ),
      this.renderer.listen(
        panelElement,
        'pointerleave',
        this.onPanelPointerLeave,
      ),
    ];
  }

  private clearPanelListeners(): void {
    for (const cleanup of this.panelListenerCleanups) {
      cleanup();
    }

    this.panelListenerCleanups = [];
    this.pointerOverPanel = false;
  }

  private closeImmediately(): void {
    this.clearShowTimer();
    this.clearHideTimer();
    this.isOpen.set(false);
    this.clearPanelListeners();
    this.removeEscapeListener?.();
    this.removeEscapeListener = null;
    this.overlayRef?.detach();
    this.panelRef = null;
    this.releaseOverlayLayer?.();
    this.releaseOverlayLayer = null;
  }

  private clearShowTimer(): void {
    if (this.showTimer !== null) {
      clearTimeout(this.showTimer);
      this.showTimer = null;
    }
  }

  private clearHideTimer(): void {
    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  private listenForEscape(): void {
    if (this.removeEscapeListener) {
      return;
    }

    this.document.addEventListener('keydown', this.onDocumentKeydown, true);
    this.removeEscapeListener = () =>
      this.document.removeEventListener('keydown', this.onDocumentKeydown, true);
  }

  private stopListeningForEscape(): void {
    this.removeEscapeListener?.();
    this.removeEscapeListener = null;
  }

  private readDelay(value: number, fallback: number): number {
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  }

  private destroy(): void {
    if (this.destroyed) {
      return;
    }

    this.destroyed = true;
    this.closeImmediately();
    this.overlayRef?.dispose();
    this.overlayRef = null;
    this.focusMonitor.stopMonitoring(this.hostElement.nativeElement);
  }
}
