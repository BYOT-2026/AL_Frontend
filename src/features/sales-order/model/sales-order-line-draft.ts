import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import { formatInventoryQtyForFormInput } from "@/lib/inventory/format-inventory-qty";

export type SalesOrderLineDraft = {
  orderedQty: string;
  unitPrice: string;
};

export function salesOrderLineDraftsFromDetail(
  detail: SalesOrderDetail
): Record<string, SalesOrderLineDraft> {
  return Object.fromEntries(
    detail.lines.map((line) => [
      line.id,
      {
        orderedQty: formatInventoryQtyForFormInput(line.orderedQty),
        unitPrice: line.unitPrice,
      },
    ])
  );
}

export function salesOrderLineDraftSeed(detail: SalesOrderDetail): string {
  return [
    detail.id,
    detail.status,
    String(detail.isApproveOnce),
    String(detail.isAlwaysApprove),
    detail.customerId, detail.salesExecutiveId, detail.mobileNumber, detail.referredBy, String(detail.isPosSale),
    ...detail.backupExecutiveIds,
    ...detail.lines.map(
      (line) => `${line.id}:${line.orderedQty}:${line.unitPrice}`
    ),
  ].join("|");
}

export function salesOrderLinesAreDirty(
  detail: SalesOrderDetail,
  drafts: Record<string, SalesOrderLineDraft>
): boolean {
  return detail.lines.some((line) => {
    const draft = drafts[line.id];
    if (!draft) return false;
    return (
      draft.orderedQty.trim() !==
        formatInventoryQtyForFormInput(line.orderedQty) ||
      draft.unitPrice.trim() !== line.unitPrice.trim()
    );
  });
}
