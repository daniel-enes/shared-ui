import type { TemplateRef } from '@angular/core';

export type UiPaginationAction = 'firstPage' | 'previousPage' | 'nextPage' | 'lastPage';

export type UiPaginationControlPresentation = 'text' | 'icon' | 'custom';

export interface UiPaginationActionLabel {
  ariaLabel: string;
  text: string;
  tooltip?: string;
}

export interface UiPaginationLabels {
  pageLabel: (pageNumber: number) => string;
  firstPage: UiPaginationActionLabel;
  previousPage: UiPaginationActionLabel;
  nextPage: UiPaginationActionLabel;
  lastPage: UiPaginationActionLabel;
}

export type UiPaginationControlTemplates = Partial<
  Record<UiPaginationAction, TemplateRef<unknown>>
>;

export interface UiPaginationRange {
  pageIndex: number;
  pageNumber: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  start: number;
  end: number;
  empty: boolean;
}

export type UiPaginationSummaryFormatter = (range: UiPaginationRange) => string;

export interface UiPageSizeSelectorLabels {
  label: string;
  optionLabel?: (pageSize: number) => string;
}

export interface UiPageJumpLabels {
  label: string;
  confirm: string;
}

export interface UiPaginationSummaryLabels {
  format: UiPaginationSummaryFormatter;
  emptyText: string;
}

export interface UiPaginatorLabels {
  ariaLabel: string;
  pagination: UiPaginationLabels;
  pageSize: UiPageSizeSelectorLabels;
  pageJump: UiPageJumpLabels;
  summary: UiPaginationSummaryLabels;
}
