import type { PurchaseQueueItem } from "@/features/purchase-list/model/purchase-list.types";
import { purchaseQueueQtyNumber } from "@/features/purchase-order/model/purchase-order-create-draft";

/** Matches Arka reference: `Item name (plant · Pending: qty)`. */
export function purchaseOrderQueueAddOptionLabel(row: PurchaseQueueItem): string {
  const name =
    row.itemName?.trim() || row.itemCode?.trim() || row.itemId;
  const plant = row.plant?.trim() || "—";
  const pending = purchaseQueueQtyNumber(row.pendingQty);
  return `${name} (${plant} · Pending: ${pending})`;
}

export const PURCHASE_ORDER_QUEUE_ADD_PLACEHOLDER =
  "Add item from Purchase Queue..." as const;