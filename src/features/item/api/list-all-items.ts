import { listItems } from "@/features/item/api/list-items";
import type { Item } from "@/features/item/model/item.types";
import type { ListItemsQuery } from "@/features/item/model/item.types";

const PAGE_SIZE = 100;

/** Walks paginated list endpoints until `total` is exhausted (max `limit` per page). */
export async function listAllItems(
  query: Omit<ListItemsQuery, "limit" | "offset"> = {}
): Promise<Item[]> {
  const items: Item[] = [];
  let offset = 0;
  let total = Number.POSITIVE_INFINITY;

  while (offset < total) {
    const page = await listItems({
      ...query,
      limit: PAGE_SIZE,
      offset,
    });
    items.push(...page.items);
    total = page.total;
    if (page.items.length === 0) break;
    offset += page.items.length;
  }

  return items;
}