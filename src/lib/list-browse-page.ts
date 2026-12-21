import type { ListPageResult } from "@/lib/list-pagination";

/**
 * Loads a full UI page when the API returns fewer rows than `total` per call.
 * For `offset > 0`, returns a single API page (used for URL page 2+).
 */
export async function consolidateListBrowsePage<T, Q extends { limit?: number; offset?: number }>(
  fetchPage: (query: Q) => Promise<ListPageResult<T>>,
  query: Q
): Promise<ListPageResult<T>> {
  const pageLimit = query.limit ?? 50;
  const startOffset = query.offset ?? 0;

  const first = await fetchPage(query);
  if (startOffset > 0) {
    return first;
  }
  if (first.items.length >= first.total || first.items.length >= pageLimit) {
    return { ...first, limit: pageLimit };
  }

  const items = [...first.items];
  let offset = first.offset + first.items.length;
  while (items.length < first.total && items.length < pageLimit) {
    const next = await fetchPage({
      ...query,
      offset,
    } as Q);
    if (next.items.length === 0) {
      break;
    }
    items.push(...next.items);
    offset += next.items.length;
  }

  return {
    items,
    limit: pageLimit,
    offset: first.offset,
    total: first.total,
  };
}