import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  OnDestroy,
  signal,
  ViewEncapsulation,
  viewChild,
} from '@angular/core';
import { UniqueIdService } from '../../forms/services/unique-id.service';
import { UiSidebarFlyoutCoordinator } from './sidebar-flyout-coordinator';

@Component({
  selector: 'ui-sidebar-group',
  templateUrl: './sidebar-group.html',
  styleUrl: './sidebar-group.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ui-sidebar-group-host',
  },
})
export class UiSidebarGroup implements OnDestroy {
  readonly submenuId = inject(UniqueIdService).generate('sidebar-group');
  readonly triggerId = `${this.submenuId}-trigger`;

  private readonly flyoutCoordinator = signal<UiSidebarFlyoutCoordinator | null>(null);
  private readonly triggerButton =
    viewChild<ElementRef<HTMLButtonElement>>('triggerButton');
  private readonly submenuElement = viewChild<ElementRef<HTMLElement>>('submenuElement');

  readonly label = input.required<string>();
  readonly expanded = model(false);
  readonly disabled = input(false);

  protected readonly flyoutMode = computed(
    () => this.flyoutCoordinator()?.enabled() ?? false,
  );
  protected readonly flyoutOpen = computed(
    () => this.flyoutCoordinator()?.activeGroupId() === this.submenuId,
  );
  protected readonly submenuExpanded = computed(() =>
    this.flyoutMode() ? this.flyoutOpen() : this.expanded(),
  );

  setFlyoutCoordinator(coordinator: UiSidebarFlyoutCoordinator): void {
    this.flyoutCoordinator.set(coordinator);
  }

  toggle(): void {
    if (this.disabled()) {
      return;
    }

    if (this.flyoutMode()) {
      const trigger = this.triggerButton()?.nativeElement;
      const panel = this.submenuElement()?.nativeElement;

      if (
        trigger &&
        panel &&
        (panel.childElementCount > 0 || Boolean(panel.textContent?.trim()))
      ) {
        this.flyoutCoordinator()?.toggle(this.submenuId, trigger, panel);
      }

      return;
    }

    this.expanded.update(expanded => !expanded);
  }

  onSubmenuClick(event: MouseEvent): void {
    const target = event.target;

    if (
      this.flyoutOpen() &&
      target instanceof Element &&
      target.closest('[uiSidebarLink]')
    ) {
      this.flyoutCoordinator()?.close(true);
    }
  }

  ngOnDestroy(): void {
    this.flyoutCoordinator()?.unregisterGroup(this.submenuId);
  }
}
