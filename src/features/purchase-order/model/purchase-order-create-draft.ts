import type { PurchaseQueueItem } from "@/features/purchase-list/model/purchase-list.types";

export const MANUAL_PO_DRAFT_QUEUE_KEY_PREFIX = "manual:" as const;

export type PurchaseOrderCreateDraftLine = {
  /** Set when the line already exists on a saved draft PO. */
  lineId?: string;
  queueKey: string;
  purchaseListItemIds: string[];
  itemId: string;
  itemCode: string | null;
  itemName: string;
  uom: string;
  plant: string;
  requiredQty: number;
  requestedQty: number;
  allocatedQty: number;
  reservedQty: number;
  pendingQty: number;
  poQty: string;
};

export function purchaseQueueQtyNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function isManualPurchaseOrderDraftLine(
  line: Pick<PurchaseOrderCreateDraftLine, "queueKey">
): boolean {
  return line.queueKey.startsWith(MANUAL_PO_DRAFT_QUEUE_KEY_PREFIX);
}

export function createManualPurchaseOrderDraftLine(): PurchaseOrderCreateDraftLine {
  return {
    queueKey: `${MANUAL_PO_DRAFT_QUEUE_KEY_PREFIX}${crypto.randomUUID()}`,
    purchaseListItemIds: [],
    itemId: "",
    itemCode: null,
    itemName: "",
    uom: "",
    plant: "",
    requiredQty: 0,
    requestedQty: 0,
    allocatedQty: 0,
    reservedQty: 0,
    pendingQty: 0,
    poQty: "1",
  };
}

export function purchaseOrderDraftLineFromQueue(
  row: PurchaseQueueItem
): PurchaseOrderCreateDraftLine {
  const pending = purchaseQueueQtyNumber(row.pendingQty);
  return {
    queueKey: row.queueKey,
    purchaseListItemIds: [...row.purchaseListItemIds],
    itemId: row.itemId,
    itemCode: row.itemCode,
    itemName: row.itemName?.trim() || row.itemCode?.trim() || row.itemId,
    uom: row.uom,
    plant: row.plant,
    requiredQty: purchaseQueueQtyNumber(row.requiredQty),
    requestedQty: purchaseQueueQtyNumber(row.requestedQty),
    allocatedQty: purchaseQueueQtyNumber(row.allocatedQty),
    reservedQty: purchaseQueueQtyNumber(row.reservedQty),
    pendingQty: pending,
    poQty: pending > 0 ? String(pending) : "0",
  };
}

export function purchaseOrderCreateDraftFromQueueKeys(
  queueItems: PurchaseQueueItem[],
  queueKeys: string[]
): PurchaseOrderCreateDraftLine[] {
  const keySet = new Set(queueKeys);
  return queueItems
    .filter((row) => keySet.has(row.queueKey))
    .map(purchaseOrderDraftLineFromQueue);
}