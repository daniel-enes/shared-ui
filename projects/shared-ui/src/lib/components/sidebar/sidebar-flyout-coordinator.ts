import { signal } from '@angular/core';

export class UiSidebarFlyoutCoordinator {
  readonly enabled = signal(false);
  readonly activeGroupId = signal<string | null>(null);

  private readonly view: Window | null;
  private trigger: HTMLButtonElement | null = null;
  private panel: HTMLElement | null = null;
  private listening = false;

  private readonly onDocumentClick = (event: MouseEvent): void => {
    const target = event.target;

    if (
      target instanceof Node &&
      (this.trigger?.contains(target) || this.panel?.contains(target))
    ) {
      return;
    }

    this.close();
  };

  private readonly onDocumentKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.activeGroupId()) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.close(true);
  };

  private readonly updatePosition = (): void => {
    const view = this.view;
    const trigger = this.trigger;
    const panel = this.panel;

    if (!view || !trigger?.isConnected || !panel?.isConnected) {
      return;
    }

    const gap = 8;
    panel.style.setProperty(
      '--_ui-sidebar-flyout-max-height',
      `${Math.max(0, view.innerHeight - gap * 2)}px`,
    );

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const panelWidth = Math.min(panelRect.width, Math.max(0, view.innerWidth - gap * 2));
    const panelHeight = Math.min(panelRect.height, Math.max(0, view.innerHeight - gap * 2));
    const rightPosition = triggerRect.right;
    const leftPosition =
      rightPosition + panelWidth <= view.innerWidth - gap
        ? rightPosition
        : triggerRect.left - panelWidth;
    const left = Math.max(
      gap,
      Math.min(leftPosition, view.innerWidth - panelWidth - gap),
    );
    const top = Math.max(
      gap,
      Math.min(triggerRect.top, view.innerHeight - panelHeight - gap),
    );

    panel.style.setProperty('--_ui-sidebar-flyout-left', `${left}px`);
    panel.style.setProperty('--_ui-sidebar-flyout-top', `${top}px`);
  };

  constructor(private readonly document: Document) {
    this.view = document.defaultView;
  }

  setEnabled(enabled: boolean, restoreFocusOnClose = true): void {
    if (this.enabled() === enabled) {
      return;
    }

    if (!enabled && this.activeGroupId()) {
      const activeElement = this.document.activeElement;
      const focusIsInPanel = Boolean(this.panel?.contains(activeElement));
      this.close(restoreFocusOnClose && focusIsInPanel);

      if (
        !restoreFocusOnClose &&
        activeElement &&
        activeElement === this.trigger
      ) {
        this.blur(activeElement);
      }
    }

    this.enabled.set(enabled);
  }

  toggle(groupId: string, trigger: HTMLButtonElement, panel: HTMLElement): void {
    if (!this.enabled()) {
      return;
    }

    if (this.activeGroupId() === groupId) {
      this.close();
      return;
    }

    this.activeGroupId.set(groupId);
    this.trigger = trigger;
    this.panel = panel;
    this.updatePosition();
    this.addListeners();
  }

  close(restoreFocus = false): void {
    const trigger = this.trigger;
    const panel = this.panel;
    const activeElement = this.document.activeElement;
    this.activeGroupId.set(null);
    this.trigger = null;
    this.panel = null;
    this.removeListeners();

    if (restoreFocus && trigger?.isConnected) {
      trigger.focus();
    } else if (activeElement && panel?.contains(activeElement)) {
      this.blur(activeElement);
    }
  }

  unregisterGroup(groupId: string): void {
    if (this.activeGroupId() === groupId) {
      this.close();
    }
  }

  destroy(): void {
    this.close();
  }

  private addListeners(): void {
    if (this.listening) {
      return;
    }

    this.document.addEventListener('click', this.onDocumentClick);
    this.document.addEventListener('keydown', this.onDocumentKeydown);
    this.document.addEventListener('scroll', this.updatePosition, true);
    this.view?.addEventListener('resize', this.updatePosition, { passive: true });
    this.listening = true;
  }

  private removeListeners(): void {
    if (!this.listening) {
      return;
    }

    this.document.removeEventListener('click', this.onDocumentClick);
    this.document.removeEventListener('keydown', this.onDocumentKeydown);
    this.document.removeEventListener('scroll', this.updatePosition, true);
    this.view?.removeEventListener('resize', this.updatePosition);
    this.listening = false;
  }

  private blur(element: Element): void {
    if ('blur' in element && typeof element.blur === 'function') {
      element.blur();
    }
  }
}
