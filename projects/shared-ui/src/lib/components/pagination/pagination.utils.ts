import type { UiPaginationRange } from './pagination.model';

export function normalizePageSize(value: number): number {
  return Number.isSafeInteger(value) && value > 0 ? value : 1;
}

export function normalizeTotalItems(value: number): number {
  return Number.isSafeInteger(value) && value > 0 ? value : 0;
}

export function calculateTotalPages(totalItems: number, pageSize: number): number {
  return Math.ceil(normalizeTotalItems(totalItems) / normalizePageSize(pageSize));
}

export function normalizePageIndex(pageIndex: number, totalPages: number): number {
  if (!Number.isSafeInteger(pageIndex) || pageIndex < 0 || totalPages <= 0) {
    return 0;
  }

  return Math.min(pageIndex, totalPages - 1);
}

export function calculatePaginationRange(
  pageIndex: number,
  pageSize: number,
  totalItems: number,
): UiPaginationRange {
  const resolvedPageSize = normalizePageSize(pageSize);
  const resolvedTotalItems = normalizeTotalItems(totalItems);
  const totalPages = calculateTotalPages(resolvedTotalItems, resolvedPageSize);
  const resolvedPageIndex = normalizePageIndex(pageIndex, totalPages);
  const empty = resolvedTotalItems === 0;
  const start = empty ? 0 : resolvedPageIndex * resolvedPageSize + 1;
  const end = empty ? 0 : Math.min(start + resolvedPageSize - 1, resolvedTotalItems);

  return {
    pageIndex: resolvedPageIndex,
    pageNumber: empty ? 0 : resolvedPageIndex + 1,
    pageSize: resolvedPageSize,
    totalItems: resolvedTotalItems,
    totalPages,
    start,
    end,
    empty,
  };
}
