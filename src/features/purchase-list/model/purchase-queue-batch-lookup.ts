import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";

export function buildPurchaseListBatchLookup(
  submittedRows: readonly PurchaseListItem[]
): ReadonlyMap<string, string> {
  const byItemId = new Map<string, string>();
  for (const row of submittedRows) {
    const batchNo = row.batchNo?.trim() ?? "";
    if (batchNo === "") continue;
    byItemId.set(row.id, batchNo);
  }
  return byItemId;
}

/** Unique batch numbers for contributing submitted rows, stable order. */
export function batchNosForQueueRow(
  purchaseListItemIds: readonly string[],
  lookup: ReadonlyMap<string, string>
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const id of purchaseListItemIds) {
    const batchNo = lookup.get(id)?.trim() ?? "";
    if (batchNo === "" || seen.has(batchNo)) continue;
    seen.add(batchNo);
    out.push(batchNo);
  }
  return out;
}