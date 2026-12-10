import {
  Component,
  inject,
  input,
  model,
  ViewEncapsulation,
} from '@angular/core';
import { UniqueIdService } from '../../forms/services/unique-id.service';

@Component({
  selector: 'ui-sidebar-group',
  templateUrl: './sidebar-group.html',
  styleUrl: './sidebar-group.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ui-sidebar-group-host',
  },
})
export class UiSidebarGroup {
  readonly submenuId = inject(UniqueIdService).generate('sidebar-group');

  readonly label = input.required<string>();
  readonly expanded = model(false);
  readonly disabled = input(false);

  toggle(): void {
    if (!this.disabled()) {
      this.expanded.update(expanded => !expanded);
    }
  }
}
