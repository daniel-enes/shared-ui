import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  contentChildren,
  effect,
  ElementRef,
  inject,
  input,
  model,
  OnDestroy,
  PLATFORM_ID,
  signal,
  ViewEncapsulation,
  viewChild,
} from '@angular/core';
import { UniqueIdService } from '../../forms/services/unique-id.service';
import { UiSidebarMobileCoordinator } from './sidebar-mobile-coordinator.service';
import { UiSidebarFlyoutCoordinator } from './sidebar-flyout-coordinator';
import { UiSidebarGroup } from './sidebar-group';

@Component({
  selector: 'ui-sidebar',
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ui-sidebar-host',
    '[attr.id]': 'resolvedId()',
    '[class.ui-sidebar-host--collapsed]': 'collapsed() && !isMobile()',
    '[class.ui-sidebar-host--mobile]': 'isMobile()',
    '[class.ui-sidebar-host--mobile-open]': 'isMobile() && mobileOpen()',
    '[style.--ui-sidebar-default-width]': 'expandedWidth()',
    '[style.--ui-sidebar-default-collapsed-width]': 'collapsedWidth()',
  },
})
export class UiSidebar implements OnDestroy {
  private readonly generatedId = inject(UniqueIdService).generate('sidebar');
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly hostElement = inject(ElementRef<HTMLElement>);
  private readonly mobileCoordinator = inject(UiSidebarMobileCoordinator);
  private readonly flyoutCoordinator = new UiSidebarFlyoutCoordinator(this.document);
  private readonly sidebarGroups = contentChildren(UiSidebarGroup, {
    descendants: true,
  });
  private readonly drawerElement = viewChild<ElementRef<HTMLElement>>('drawerElement');
  private readonly mobileCloseButton =
    viewChild<ElementRef<HTMLButtonElement>>('mobileCloseButton');
  private returnFocusTarget: HTMLElement | null = null;

  readonly collapsed = model(false);
  readonly mobileOpen = model(false);
  readonly id = input<string | undefined>();
  readonly ariaLabel = input.required<string>();
  readonly expandedWidth = input('16rem');
  readonly collapsedWidth = input('4.5rem');
  readonly collapseLabel = input('Recolher navegação');
  readonly expandLabel = input('Expandir navegação');
  readonly closeLabel = input('Fechar navegação');
  readonly mobileBreakpoint = input(992);
  readonly showCollapseToggle = input(true);

  protected readonly isMobile = signal(false);

  readonly resolvedId = computed(() => this.id() ?? this.generatedId);
  readonly navigationId = computed(() => `${this.resolvedId()}-navigation`);

  constructor() {
    effect(onCleanup => {
      const breakpoint = this.mobileBreakpoint();
      const view = this.document.defaultView;

      if (!this.browser || !view) {
        return;
      }

      const updateViewport = (): void => {
        this.isMobile.set(view.innerWidth < breakpoint);
      };

      updateViewport();
      view.addEventListener('resize', updateViewport, { passive: true });
      onCleanup(() => view.removeEventListener('resize', updateViewport));
    });

    effect(() => {
      if (!this.isMobile() && this.mobileOpen()) {
        this.mobileOpen.set(false);
      }
    });

    effect(() => {
      const isMobile = this.isMobile();
      this.flyoutCoordinator.setEnabled(
        this.collapsed() && !isMobile,
        !isMobile || this.mobileOpen(),
      );

      for (const group of this.sidebarGroups()) {
        group.setFlyoutCoordinator(this.flyoutCoordinator);
      }
    });

    effect(onCleanup => {
      const isMobile = this.isMobile();
      const isOpen = this.mobileOpen();
      const drawer = this.drawerElement()?.nativeElement;
      const closeButton = this.mobileCloseButton()?.nativeElement;

      if (!this.browser || !isMobile || !isOpen || !drawer || !closeButton) {
        return;
      }

      const activeElement = this.document.activeElement;
      this.returnFocusTarget =
        activeElement instanceof HTMLElement &&
        activeElement !== this.document.body &&
        !this.hostElement.nativeElement.contains(activeElement)
          ? activeElement
          : null;

      const unregister = this.mobileCoordinator.register({
        host: this.hostElement.nativeElement,
        close: () => this.mobileOpen.set(false),
        trapFocus: event => this.trapFocus(event, drawer),
      });

      closeButton.focus();

      onCleanup(() => {
        unregister();

        const returnTarget = this.returnFocusTarget;
        this.returnFocusTarget = null;

        if (
          returnTarget?.isConnected &&
          !returnTarget.closest('[inert]') &&
          !this.hostElement.nativeElement.contains(returnTarget)
        ) {
          returnTarget.focus();
        } else {
          const activeElement = this.document.activeElement;

          if (activeElement instanceof HTMLElement && drawer.contains(activeElement)) {
            activeElement.blur();
          }
        }
      });
    });
  }

  toggleCollapsed(): void {
    this.collapsed.update(collapsed => !collapsed);
  }

  ngOnDestroy(): void {
    this.flyoutCoordinator.destroy();
  }

  protected closeMobile(): void {
    this.mobileOpen.set(false);
  }

  protected onSidebarClick(event: MouseEvent): void {
    const target = event.target;

    if (
      this.isMobile() &&
      this.mobileOpen() &&
      target instanceof Element &&
      target.closest('[uiSidebarLink]')
    ) {
      this.closeMobile();
    }
  }

  private trapFocus(event: KeyboardEvent, drawer: HTMLElement): void {
    const focusableElements = Array.from(
      drawer.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter(element => {
      if (element.closest('[hidden], [inert], [aria-hidden="true"]')) {
        return false;
      }

      const style = this.document.defaultView?.getComputedStyle(element);
      return style?.display !== 'none' && style?.visibility !== 'hidden';
    });

    const first = focusableElements[0];
    const last = focusableElements.at(-1);

    if (!first || !last) {
      event.preventDefault();
      this.mobileCloseButton()?.nativeElement.focus();
      return;
    }

    const activeElement = this.document.activeElement;

    if (event.shiftKey && (activeElement === first || !drawer.contains(activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (activeElement === last || !drawer.contains(activeElement))) {
      event.preventDefault();
      first.focus();
    }
  }
}
