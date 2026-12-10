import {
  Component,
  computed,
  inject,
  input,
  model,
  ViewEncapsulation,
} from '@angular/core';
import { UniqueIdService } from '../../forms/services/unique-id.service';

@Component({
  selector: 'ui-sidebar',
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ui-sidebar-host',
    '[attr.id]': 'resolvedId()',
    '[class.ui-sidebar-host--collapsed]': 'collapsed()',
    '[style.--ui-sidebar-default-width]': 'expandedWidth()',
    '[style.--ui-sidebar-default-collapsed-width]': 'collapsedWidth()',
  },
})
export class UiSidebar {
  private readonly generatedId = inject(UniqueIdService).generate('sidebar');

  readonly collapsed = model(false);
  readonly id = input<string | undefined>();
  readonly ariaLabel = input.required<string>();
  readonly expandedWidth = input('16rem');
  readonly collapsedWidth = input('4.5rem');
  readonly collapseLabel = input('Recolher navegação');
  readonly expandLabel = input('Expandir navegação');
  readonly showCollapseToggle = input(true);

  readonly resolvedId = computed(() => this.id() ?? this.generatedId);
  readonly navigationId = computed(() => `${this.resolvedId()}-navigation`);

  toggleCollapsed(): void {
    this.collapsed.update(collapsed => !collapsed);
  }
}
