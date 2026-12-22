import {
  purchaseQueueQtyNumber,
  type PurchaseOrderCreateDraftLine,
} from "@/features/purchase-order/model/purchase-order-create-draft";
import { purchaseOrderLineQtyBreakdown } from "@/features/purchase-order/model/purchase-order-line-qty-breakdown";
import type { PurchaseOrderDetail } from "@/features/purchase-order/model/purchase-order.types";
import type { PurchaseQueueItem } from "@/features/purchase-list/model/purchase-list.types";
import { formatInventoryQtyForFormInput } from "@/lib/inventory/format-inventory-qty";

export type PurchaseOrderEditDraft = {
  supplierId: string;
  lines: PurchaseOrderCreateDraftLine[];
};

export function purchaseOrderDraftLinesFromDetail(
  detail: PurchaseOrderDetail,
  queueItems: readonly PurchaseQueueItem[]
): PurchaseOrderCreateDraftLine[] {
  return detail.lines.map((line) => {
    const breakdown = purchaseOrderLineQtyBreakdown(line, queueItems);
    const queueMatch = queueItems.find(
      (row) =>
        row.itemId === line.itemId &&
        row.uom === line.uom &&
        (row.plant?.trim() || "") === (line.plant?.trim() || "")
    );
    const required =
      breakdown?.requiredQty ?? purchaseQueueQtyNumber(line.requiredQty);
    return {
      lineId: line.id,
      queueKey: queueMatch?.queueKey ?? line.id,
      purchaseListItemIds: queueMatch?.purchaseListItemIds ?? [],
      itemId: line.itemId,
      itemCode: line.itemCode,
      itemName: line.itemName,
      uom: line.uom,
      plant: line.plant,
      requiredQty: required,
      requestedQty: breakdown?.orderQty ?? required,
      allocatedQty: breakdown?.allocatedQty ?? 0,
      reservedQty: breakdown?.reservedQty ?? 0,
      pendingQty: breakdown?.pendingQty ?? 0,
      poQty: formatInventoryQtyForFormInput(line.poQty),
    };
  });
}

export function purchaseOrderEditDraftFromDetail(
  detail: PurchaseOrderDetail,
  queueItems: readonly PurchaseQueueItem[]
): PurchaseOrderEditDraft {
  return {
    supplierId: detail.supplierId,
    lines: purchaseOrderDraftLinesFromDetail(detail, queueItems),
  };
}

export function purchaseOrderEditDraftSeed(
  detail: PurchaseOrderDetail
): string {
  return [
    detail.id,
    detail.status,
    detail.supplierId,
    detail.plant,
    ...detail.lines.map(
      (line) =>
        `${line.id}:${line.itemId}:${line.plant}:${line.poQty}`
    ),
  ].join("|");
}

function lineSnapshot(lines: PurchaseOrderCreateDraftLine[]): string {
  return lines
    .map(
      (line) =>
        `${line.lineId ?? ""}:${line.queueKey}:${line.itemId}:${line.plant}:${line.poQty}`
    )
    .join(",");
}

export function purchaseOrderEditDraftIsDirty(
  baseline: PurchaseOrderEditDraft,
  current: PurchaseOrderEditDraft
): boolean {
  if (baseline.supplierId !== current.supplierId) return true;
  return lineSnapshot(baseline.lines) !== lineSnapshot(current.lines);
}

export function purchaseOrderEditDraftHeaderPlant(
  lines: PurchaseOrderCreateDraftLine[]
): string {
  return (
    lines.find((line) => line.plant.trim() !== "")?.plant.trim() ?? ""
  );
}

export function queueItemsAvailableForPoDraft(
  queueItems: readonly PurchaseQueueItem[],
  draftLines: readonly PurchaseOrderCreateDraftLine[]
): PurchaseQueueItem[] {
  const usedQueueKeys = new Set(draftLines.map((row) => row.queueKey));
  return queueItems.filter((row) => {
    if (usedQueueKeys.has(row.queueKey)) return false;
    return !draftLines.some(
      (line) =>
        line.itemId === row.itemId &&
        (line.plant?.trim() || "") === (row.plant?.trim() || "") &&
        line.uom === row.uom
    );
  });
}
