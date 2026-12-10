export interface UiPaginationLabels {
  firstPage: string;
  previousPage: string;
  nextPage: string;
  lastPage: string;
  page: string;
  itemsPerPage: string;
  rangeSummary: string;
  emptySummary: string;
}

export const DEFAULT_UI_PAGINATION_LABELS: UiPaginationLabels = {
  firstPage: 'Primeira página',
  previousPage: 'Página anterior',
  nextPage: 'Próxima página',
  lastPage: 'Última página',
  page: 'Página {page}',
  itemsPerPage: 'Itens por página',
  rangeSummary: 'Exibindo {start}-{end} de {total} registros',
  emptySummary: 'Nenhum registro',
};
