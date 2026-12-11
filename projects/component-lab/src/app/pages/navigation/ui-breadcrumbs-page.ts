import { Component, signal } from '@angular/core';
import { UiBreadcrumbs } from '@daniel-enes/shared-ui';
import type { BreadcrumbItem } from '@daniel-enes/shared-ui';

@Component({
  selector: 'app-ui-breadcrumbs-page',
  imports: [UiBreadcrumbs],
  templateUrl: './ui-breadcrumbs-page.html',
  styleUrl: './ui-breadcrumbs-page.scss',
})
export class UiBreadcrumbsPage {
  protected readonly routerItems: readonly BreadcrumbItem[] = [
    { kind: 'router', label: 'Início', routerLink: '/' },
    {
      kind: 'router',
      label: 'Navegação',
      routerLink: '/navigation/ui-sidebar',
    },
    { kind: 'text', label: 'UiBreadcrumbs', current: true },
  ];

  protected readonly conventionalItems: readonly BreadcrumbItem[] = [
    { kind: 'href', label: 'Angular Router', href: 'https://angular.dev/guide/routing' },
    { kind: 'text', label: 'Referência externa', current: true },
  ];

  protected readonly textItems: readonly BreadcrumbItem[] = [
    { kind: 'router', label: 'Administração', routerLink: '/navigation/ui-sidebar' },
    { kind: 'text', label: 'Seção sem destino' },
    { kind: 'text', label: 'Detalhes', current: true },
  ];

  protected readonly longLabelItems: readonly BreadcrumbItem[] = [
    { kind: 'router', label: 'Início', routerLink: '/' },
    {
      kind: 'text',
      label:
        'Configurações administrativas avançadas para gerenciamento de usuários',
    },
    { kind: 'text', label: 'Detalhes da conta atual', current: true },
  ];

  protected readonly manyLevelItems: readonly BreadcrumbItem[] = [
    { kind: 'router', label: 'Início', routerLink: '/' },
    { kind: 'text', label: 'Organização' },
    { kind: 'text', label: 'Administração' },
    { kind: 'text', label: 'Acessos' },
    { kind: 'text', label: 'Usuários' },
    { kind: 'text', label: 'Equipes' },
    { kind: 'text', label: 'Equipe de suporte' },
    { kind: 'text', label: 'Membros' },
    { kind: 'text', label: 'Detalhes', current: true },
  ];

  protected readonly separator = signal('/');
  protected readonly separatorOptions = ['/', '›', '·'];
}
