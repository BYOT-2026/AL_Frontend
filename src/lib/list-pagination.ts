/** Standard ERP list page size (URL browse + API `limit` request). */
export const ERP_LIST_PAGE_SIZE = 50;

export type ListPageResult<T> = {
  items: T[];
  limit: number;
  offset: number;
  total: number;
};

export function listOffsetFromPage(page: number, pageSize: number): number {
  return Math.max(0, (page - 1) * pageSize);
}

/** Whether another server page exists after the rows currently shown. */
export function hasNextListPage(
  offset: number,
  itemCount: number,
  total: number
): boolean {
  return itemCount > 0 && offset + itemCount < total;
}

export function nextListPageOffset(
  offset: number,
  itemCount: number,
  fallbackPageSize: number
): number {
  return offset + (itemCount > 0 ? itemCount : fallbackPageSize);
}

export function previousListPageOffset(
  offset: number,
  pageSize: number
): number {
  return Math.max(0, offset - pageSize);
}

/**
 * Page size for URL offset math. When the API returns fewer rows than its
 * `limit` but `total` is larger, stride by the row count (common when the
 * backend caps page size below the requested limit).
 */
export function listPageStride(
  limit: number,
  itemCount: number,
  total: number,
  offset: number
): number {
  if (
    itemCount > 0 &&
    itemCount < limit &&
    offset + itemCount < total
  ) {
    return itemCount;
  }
  return limit;
}

export function listPageNumberFromOffset(
  nextOffset: number,
  pageSize: number
): number {
  if (pageSize <= 0) return 1;
  return Math.floor(nextOffset / pageSize) + 1;
}