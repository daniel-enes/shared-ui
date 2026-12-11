import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { BreadcrumbItem } from './breadcrumb-item.model';

@Component({
  selector: 'ui-breadcrumbs',
  imports: [RouterLink],
  templateUrl: './breadcrumbs.html',
  styleUrl: './breadcrumbs.scss',
})
export class UiBreadcrumbs {
  readonly items = input.required<readonly BreadcrumbItem[]>();

  readonly separator = input('/');

  readonly ariaLabel = input.required<string>();
}
