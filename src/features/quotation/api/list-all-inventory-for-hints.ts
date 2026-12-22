import { listInventory } from "@/features/inventory/api/list-inventory";
import type { InventoryItem } from "@/features/inventory/model/inventory.types";

const PAGE_SIZE = 100;

/** Loads inventory rows for quotation line stock hints (totals per item). */
export async function listAllInventoryForQuotationHints(): Promise<
  InventoryItem[]
> {
  const rows: InventoryItem[] = [];
  let offset = 0;
  let total = Number.POSITIVE_INFINITY;

  while (offset < total) {
    const page = await listInventory({
      status: "active",
      include_zero: true,
      limit: PAGE_SIZE,
      offset,
    });
    rows.push(...page.items);
    total = page.total;
    if (page.items.length === 0) break;
    offset += page.items.length;
  }

  return rows;
}
