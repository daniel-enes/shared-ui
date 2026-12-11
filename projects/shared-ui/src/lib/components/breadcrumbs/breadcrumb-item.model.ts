import type { RouterLinkTarget } from '../button/button-link/button-link';

export type BreadcrumbItem =
  | {
      kind: 'router';
      label: string;
      routerLink: NonNullable<RouterLinkTarget>;
      href?: never;
      current?: never;
    }
  | {
      kind: 'href';
      label: string;
      href: string;
      routerLink?: never;
      current?: never;
    }
  | {
      kind: 'text';
      label: string;
      current?: boolean;
      routerLink?: never;
      href?: never;
    };
