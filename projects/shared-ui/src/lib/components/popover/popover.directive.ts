import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { InteractivityChecker } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { Overlay, OverlayContainer } from '@angular/cdk/overlay';
import type {
  ConnectedPosition,
  FlexibleConnectedPositionStrategy,
  OverlayRef,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import {
  booleanAttribute,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  model,
  PLATFORM_ID,
  signal,
  untracked,
  ViewContainerRef,
} from '@angular/core';
import type { ComponentRef } from '@angular/core';
import type { Subscription } from 'rxjs';
import { UniqueIdService } from '../../forms/services/unique-id.service';
import { UiOverlayLayer } from '../overlay/overlay-layer.service';
import { UiPopoverPanel } from './popover-panel';
import type { UiPopoverContent, UiPopoverPosition } from './popover.model';

const POSITIONS: Record<UiPopoverPosition, ConnectedPosition> = {
  top: { originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -8 },
  bottom: { originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: 8 },
  left: { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -8 },
  right: { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: 8 },
};

const FALLBACKS: Record<UiPopoverPosition, UiPopoverPosition[]> = {
  top: ['bottom', 'right', 'left'],
  bottom: ['top', 'right', 'left'],
  left: ['right', 'top', 'bottom'],
  right: ['left', 'top', 'bottom'],
};

@Directive({
  selector: '[uiPopover]:not(ui-button):not(ui-button-link)',
  exportAs: 'uiPopover',
  host: {
    '(click)': 'toggle()',
    '[attr.aria-haspopup]': 'available() ? "dialog" : null',
    '[attr.aria-expanded]': 'available() ? visible() : null',
    '[attr.aria-controls]': 'visible() ? panelId : null',
  },
})
export class UiPopover {
  readonly uiPopover = input<UiPopoverContent | null>(null);
  readonly uiPopoverPosition = input<UiPopoverPosition>('top');
  readonly uiPopoverOpen = model(false);
  readonly uiPopoverDisabled = input(false, { transform: booleanAttribute });
  protected readonly visible = signal(false);
  protected readonly panelId = inject(UniqueIdService).generate('popover');
  private readonly generatedTriggerId = inject(UniqueIdService).generate('popover-trigger');
  protected readonly available = computed(() => {
    const content = this.uiPopover();
    return !this.uiPopoverDisabled() &&
      (typeof content === 'string' ? content.trim().length > 0 : content !== null);
  });

  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly trigger = inject(ElementRef<HTMLElement>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly directionality = inject(Directionality);
  private readonly interactivity = inject(InteractivityChecker);
  private readonly overlay = inject(Overlay);
  private readonly overlayContainer = inject(OverlayContainer);
  private readonly layer = inject(UiOverlayLayer);
  private overlayRef: OverlayRef | null = null;
  private panelRef: ComponentRef<UiPopoverPanel> | null = null;
  private outsideSubscription: Subscription | null = null;
  private releaseLayer: (() => void) | null = null;
  private themeObserver: MutationObserver | null = null;
  private modal: HTMLElement | null = null;
  private closing = false;
  private destroyed = false;
  private generatedIdApplied = false;

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && !event.defaultPrevented && this.visible()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.close('escape');
    }
  };

  private readonly onScroll = (event: Event): void => {
    const target = event.target;
    if (target === this.document || (target instanceof Node && target.contains(this.trigger.nativeElement))) {
      this.overlayRef?.updatePosition();
    }
  };

  private readonly onModalHide = (): void => this.close('outside');

  constructor() {
    effect(() => {
      const requested = this.uiPopoverOpen();
      const available = this.available();
      const content = this.uiPopover();
      const position = this.uiPopoverPosition();
      const direction = this.directionality.value;

      untracked(() => {
        if (!this.browser || this.destroyed) {
          return;
        }
        if (!available || !content) {
          if (requested) {
            this.uiPopoverOpen.set(false);
          }
          this.closePanel(true);
        } else if (requested) {
          if (!this.visible()) {
            this.openPanel(content, position, direction);
          } else {
            this.panelRef?.setInput('content', content);
            this.overlayRef?.updatePositionStrategy(this.positionStrategy(position, direction));
            this.overlayRef?.updatePosition();
          }
        } else {
          this.closePanel(true);
        }
      });
    });

    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.closePanel(false);
      this.overlayRef?.dispose();
      this.overlayRef = null;
    });
  }

  protected toggle(): void {
    if (this.browser && this.available()) {
      if (this.visible()) {
        this.close('toggle');
      } else {
        this.uiPopoverOpen.set(true);
      }
    }
  }

  private openPanel(content: UiPopoverContent, position: UiPopoverPosition, direction: 'ltr' | 'rtl'): void {
    const ref = this.overlayRef ??= this.overlay.create({
      positionStrategy: this.positionStrategy(position, direction),
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
      panelClass: 'ui-popover-overlay-pane',
      maxWidth: 'calc(100vw - 16px)',
      hasBackdrop: false,
      direction: this.directionality,
      usePopover: false,
    });

    this.modal = this.trigger.nativeElement.closest('.modal.show') as HTMLElement | null;
    ref.hostElement.style.pointerEvents = 'none';
    ref.hostElement.style.position = this.modal ? 'fixed' : '';
    if (this.modal) {
      this.modal.appendChild(ref.hostElement);
      this.modal.addEventListener('hide.bs.modal', this.onModalHide);
    } else {
      this.overlayContainer.getContainerElement().appendChild(ref.hostElement);
    }

    this.releaseLayer = this.layer.acquire();
    try {
      ref.updatePositionStrategy(this.positionStrategy(position, direction));
      const panel = ref.attach(new ComponentPortal(UiPopoverPanel, this.viewContainer));
      this.panelRef = panel;
      panel.setInput('panelId', this.panelId);
      panel.setInput('triggerId', this.ensureTriggerId());
      panel.setInput('content', content);
      panel.changeDetectorRef.detectChanges();
      panel.onDestroy(() => {
        if (!this.closing && !this.destroyed) {
          this.uiPopoverOpen.set(false);
          this.closePanel(true);
        }
      });
      this.visible.set(true);
      this.syncTheme();
      this.observeTheme();
      this.outsideSubscription = ref.outsidePointerEvents().subscribe(event => {
        if (!this.trigger.nativeElement.contains(event.target as Node)) {
          this.close('outside');
        }
      });
      this.document.addEventListener('keydown', this.onKeydown, true);
      this.document.addEventListener('scroll', this.onScroll, true);
      ref.updatePosition();
      this.focusPanel();
    } catch (error) {
      this.closePanel(false);
      this.uiPopoverOpen.set(false);
      throw error;
    }
  }

  private positionStrategy(position: UiPopoverPosition, direction: 'ltr' | 'rtl'): FlexibleConnectedPositionStrategy {
    const positionFor = (side: UiPopoverPosition): ConnectedPosition => {
      const anchors = POSITIONS[side];
      if (side === 'top' || side === 'bottom') {
        return anchors;
      }
      const originIsStart = (side === 'left') !== (direction === 'rtl');
      return { ...anchors, originX: originIsStart ? 'start' : 'end', overlayX: originIsStart ? 'end' : 'start' };
    };
    return this.overlay.position().flexibleConnectedTo(this.trigger.nativeElement)
      .withPositions([positionFor(position), ...FALLBACKS[position].map(positionFor)])
      .withViewportMargin(8)
      .withFlexibleDimensions(false)
      .withPush(true);
  }

  private focusPanel(): void {
    const panel = this.panelRef?.location.nativeElement as HTMLElement | undefined;
    const surface = panel?.querySelector<HTMLElement>('[role="dialog"]');
    if (!surface) {
      return;
    }
    const candidates = surface.querySelectorAll<HTMLElement>(
      'a[href], button, input, select, textarea, [tabindex], [contenteditable="true"]',
    );
    const first = Array.from(candidates).find(element =>
      this.interactivity.isFocusable(element) && this.interactivity.isTabbable(element),
    );
    (first ?? surface).focus();
  }

  private syncTheme(): void {
    const panel = this.panelRef?.location.nativeElement as HTMLElement | undefined;
    const theme = this.trigger.nativeElement.closest('[data-bs-theme]')?.getAttribute('data-bs-theme');
    if (panel) {
      if (theme) {
        panel.setAttribute('data-bs-theme', theme);
      } else {
        panel.removeAttribute('data-bs-theme');
      }
    }
  }

  private ensureTriggerId(): string {
    const trigger = this.trigger.nativeElement;
    if (!trigger.id) {
      trigger.id = this.generatedTriggerId;
      this.generatedIdApplied = true;
    }
    return trigger.id;
  }

  private observeTheme(): void {
    const view = this.document.defaultView;
    if (!view?.MutationObserver) {
      return;
    }
    this.themeObserver = new view.MutationObserver(() => {
      this.syncTheme();
      this.panelRef?.setInput('triggerId', this.ensureTriggerId());
    });
    let element: HTMLElement | null = this.trigger.nativeElement;
    while (element) {
      this.themeObserver.observe(element, {
        attributes: true,
        attributeFilter: element === this.trigger.nativeElement
          ? ['data-bs-theme', 'id']
          : ['data-bs-theme'],
      });
      element = element.parentElement;
    }
  }

  private close(reason: 'escape' | 'outside' | 'toggle'): void {
    this.uiPopoverOpen.set(false);
    this.closePanel(false);
    if (reason === 'escape' && this.trigger.nativeElement.isConnected && !this.destroyed) {
      this.trigger.nativeElement.focus();
    }
  }

  private closePanel(restoreIfFocused: boolean): void {
    if (this.closing) {
      return;
    }
    this.closing = true;
    const panel = this.panelRef?.location.nativeElement as HTMLElement | undefined;
    const shouldRestore = restoreIfFocused && (panel?.contains(this.document.activeElement) ?? false);
    this.visible.set(false);
    this.outsideSubscription?.unsubscribe();
    this.outsideSubscription = null;
    this.document.removeEventListener('keydown', this.onKeydown, true);
    this.document.removeEventListener('scroll', this.onScroll, true);
    this.modal?.removeEventListener('hide.bs.modal', this.onModalHide);
    this.modal = null;
    this.themeObserver?.disconnect();
    this.themeObserver = null;
    if (this.generatedIdApplied && this.trigger.nativeElement.id === this.generatedTriggerId) {
      this.trigger.nativeElement.removeAttribute('id');
    }
    this.generatedIdApplied = false;
    this.panelRef = null;
    this.overlayRef?.detach();
    this.releaseLayer?.();
    this.releaseLayer = null;
    if (shouldRestore && this.trigger.nativeElement.isConnected && !this.destroyed) {
      this.trigger.nativeElement.focus();
    }
    this.closing = false;
  }
}
