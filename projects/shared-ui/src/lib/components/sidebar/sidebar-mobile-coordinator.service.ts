import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

interface SidebarDrawerRegistration {
  host: HTMLElement;
  close: () => void;
  trapFocus: (event: KeyboardEvent) => void;
}

@Injectable({ providedIn: 'root' })
export class UiSidebarMobileCoordinator {
  private readonly document = inject(DOCUMENT);
  private readonly drawers = new Map<HTMLElement, SidebarDrawerRegistration>();
  private readonly originalInert = new Map<HTMLElement, boolean>();
  private readonly originalStackOrder = new Map<HTMLElement, string>();
  private scrollLock: { body: string; documentElement: string } | null = null;
  private listening = false;

  private readonly onKeydown = (event: KeyboardEvent): void => {
    const activeDrawer = Array.from(this.drawers.values()).at(-1);

    if (!activeDrawer) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      activeDrawer.close();
      return;
    }

    if (event.key === 'Tab') {
      activeDrawer.trapFocus(event);
    }
  };

  register(registration: SidebarDrawerRegistration): () => void {
    if (this.drawers.size === 0) {
      this.lockScroll();
    }

    this.drawers.delete(registration.host);
    this.drawers.set(registration.host, registration);
    this.updateStackOrder();
    this.updateBackgroundInertness();

    if (!this.listening) {
      this.document.addEventListener('keydown', this.onKeydown);
      this.listening = true;
    }

    let released = false;

    return () => {
      if (released) {
        return;
      }

      released = true;
      this.unregister(registration);
    };
  }

  private unregister(registration: SidebarDrawerRegistration): void {
    if (this.drawers.get(registration.host) !== registration) {
      return;
    }

    this.drawers.delete(registration.host);
    this.restoreStackOrder(registration.host);

    if (this.drawers.size === 0) {
      this.document.removeEventListener('keydown', this.onKeydown);
      this.listening = false;
      this.updateBackgroundInertness();
      this.restoreScroll();
      return;
    }

    this.updateStackOrder();
    this.updateBackgroundInertness();
  }

  private lockScroll(): void {
    const body = this.document.body;
    const documentElement = this.document.documentElement;

    this.scrollLock = {
      body: body.style.overflow,
      documentElement: documentElement.style.overflow,
    };
    body.style.overflow = 'hidden';
    documentElement.style.overflow = 'hidden';
  }

  private restoreScroll(): void {
    if (!this.scrollLock) {
      return;
    }

    this.document.body.style.overflow = this.scrollLock.body;
    this.document.documentElement.style.overflow = this.scrollLock.documentElement;
    this.scrollLock = null;
  }

  private updateStackOrder(): void {
    Array.from(this.drawers.keys()).forEach((host, index) => {
      if (!this.originalStackOrder.has(host)) {
        this.originalStackOrder.set(
          host,
          host.style.getPropertyValue('--_ui-sidebar-stack-order'),
        );
      }

      host.style.setProperty('--_ui-sidebar-stack-order', String(index * 2));
    });
  }

  private restoreStackOrder(host: HTMLElement): void {
    const original = this.originalStackOrder.get(host);

    if (original === undefined) {
      return;
    }

    if (original) {
      host.style.setProperty('--_ui-sidebar-stack-order', original);
    } else {
      host.style.removeProperty('--_ui-sidebar-stack-order');
    }

    this.originalStackOrder.delete(host);
  }

  private updateBackgroundInertness(): void {
    const body = this.document.body;
    const activeHost = Array.from(this.drawers.keys()).at(-1);
    const blockedElements = new Set<HTMLElement>();

    if (body && activeHost) {
      const visit = (parent: HTMLElement): void => {
        for (const child of Array.from(parent.children)) {
          if (!(child instanceof HTMLElement)) {
            continue;
          }

          if (child === activeHost) {
            continue;
          }

          if (child.contains(activeHost)) {
            visit(child);
          } else {
            blockedElements.add(child);
          }
        }
      };

      visit(body);
    }

    for (const element of blockedElements) {
      if (!this.originalInert.has(element)) {
        this.originalInert.set(element, element.hasAttribute('inert'));
      }

      element.setAttribute('inert', '');
    }

    for (const [element, wasInert] of this.originalInert) {
      if (blockedElements.has(element)) {
        continue;
      }

      if (wasInert) {
        element.setAttribute('inert', '');
      } else {
        element.removeAttribute('inert');
      }

      this.originalInert.delete(element);
    }
  }
}
