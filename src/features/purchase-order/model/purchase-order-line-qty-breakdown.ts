import { purchaseQueueQtyNumber } from "@/features/purchase-order/model/purchase-order-create-draft";
import type { PurchaseOrderLine } from "@/features/purchase-order/model/purchase-order.types";
import type { PurchaseQueueItem } from "@/features/purchase-list/model/purchase-list.types";

export type PurchaseOrderLineQtyBreakdown = {
  requiredQty: number;
  orderQty: number;
  allocatedQty: number;
  reservedQty: number;
  pendingQty: number;
};

export function purchaseOrderLineQtyBreakdown(
  line: PurchaseOrderLine,
  queueItems: readonly PurchaseQueueItem[]
): PurchaseOrderLineQtyBreakdown | null {
  const plant = line.plant?.trim() || "";
  const matches = queueItems.filter(
    (row) =>
      row.itemId === line.itemId &&
      (row.plant?.trim() || "") === plant &&
      row.uom === line.uom
  );

  if (matches.length === 0) {
    if (!line.requiredQty.trim()) return null;
    const required = purchaseQueueQtyNumber(line.requiredQty);
    return {
      requiredQty: required,
      orderQty: required,
      allocatedQty: 0,
      reservedQty: 0,
      pendingQty: 0,
    };
  }

  return matches.reduce<PurchaseOrderLineQtyBreakdown>(
    (totals, row) => ({
      requiredQty:
        totals.requiredQty + purchaseQueueQtyNumber(row.requiredQty),
      orderQty:
        totals.orderQty + purchaseQueueQtyNumber(row.requestedQty),
      allocatedQty:
        totals.allocatedQty + purchaseQueueQtyNumber(row.allocatedQty),
      reservedQty:
        totals.reservedQty + purchaseQueueQtyNumber(row.reservedQty),
      pendingQty:
        totals.pendingQty + purchaseQueueQtyNumber(row.pendingQty),
    }),
    {
      requiredQty: 0,
      orderQty: 0,
      allocatedQty: 0,
      reservedQty: 0,
      pendingQty: 0,
    }
  );
}