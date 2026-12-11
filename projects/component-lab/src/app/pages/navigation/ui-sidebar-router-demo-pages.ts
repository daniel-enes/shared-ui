import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-overview-page',
  template: `
    <section class="card" aria-labelledby="admin-overview-title">
      <div class="card-body">
        <h2 id="admin-overview-title" class="h3">Visão geral</h2>
        <p class="text-body-secondary mb-0">
          Resumo do portal administrativo e dos espaços de trabalho.
        </p>
      </div>
    </section>
  `,
})
export class AdminOverviewPage {}

@Component({
  selector: 'app-admin-requests-page',
  template: `
    <section class="card" aria-labelledby="admin-requests-title">
      <div class="card-body">
        <h2 id="admin-requests-title" class="h3">Solicitações</h2>
        <p class="text-body-secondary">
          Área demonstrativa para acompanhar solicitações recebidas.
        </p>
        <ul class="mb-0">
          <li>Atualização cadastral</li>
          <li>Acesso ao espaço de trabalho</li>
          <li>Revisão de permissões</li>
        </ul>
      </div>
    </section>
  `,
})
export class AdminRequestsPage {}

@Component({
  selector: 'app-admin-reports-page',
  template: `
    <section class="card" aria-labelledby="admin-reports-title">
      <div class="card-body">
        <h2 id="admin-reports-title" class="h3">Relatórios</h2>
        <p class="text-body-secondary mb-0">
          Área demonstrativa para relatórios de atividade e utilização.
        </p>
      </div>
    </section>
  `,
})
export class AdminReportsPage {}

@Component({
  selector: 'app-admin-settings-page',
  template: `
    <section class="card" aria-labelledby="admin-settings-title">
      <div class="card-body">
        <h2 id="admin-settings-title" class="h3">Configurações</h2>
        <p class="text-body-secondary mb-0">
          Área demonstrativa para preferências e configurações administrativas.
        </p>
      </div>
    </section>
  `,
})
export class AdminSettingsPage {}
