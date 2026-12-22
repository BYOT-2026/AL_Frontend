import type { PurchaseOrderCreateDraftLine } from "@/features/purchase-order/model/purchase-order-create-draft";
import type { PurchaseOrderLine } from "@/features/purchase-order/model/purchase-order.types";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";

export type PurchaseOrderExcelExportRow = {
  partNumber: string;
  quantity: string;
};

function partNumberFromCode(itemCode: string | null | undefined): string {
  return itemCode?.trim() ?? "";
}

export function purchaseOrderExcelRowsFromDetailLines(
  lines: readonly PurchaseOrderLine[]
): PurchaseOrderExcelExportRow[] {
  return lines.map((line) => ({
    partNumber: partNumberFromCode(line.itemCode),
    quantity: formatInventoryQtyForDisplay(line.poQty),
  }));
}

export function purchaseOrderExcelRowsFromDraftLines(
  lines: readonly PurchaseOrderCreateDraftLine[]
): PurchaseOrderExcelExportRow[] {
  return lines.map((line) => ({
    partNumber: partNumberFromCode(line.itemCode),
    quantity: formatInventoryQtyForDisplay(line.poQty),
  }));
}

export function purchaseOrderExcelExportFilename(poNo: string | null | undefined): string {
  const base = (poNo ?? "purchase-order").trim().replace(/[^\w.-]+/g, "_");
  return `${base || "purchase-order"}.xlsx`;
}