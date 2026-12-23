import type { components } from "@/lib/api-types";
import { isPositiveInventoryQty } from "@/lib/inventory/inventory-qty-math";
import { formatInventoryQtyForFormInput } from "@/lib/inventory/format-inventory-qty";
import {
  salesOrderPartyIds,
  type SalesOrderHeaderValues,
} from "@/features/sales-order/model/sales-order-header";
import type { SalesOrderLineDraft } from "@/features/sales-order/model/sales-order-line-draft";
import {
  salesOrderLineIsService,
  type SalesOrderDetail,
} from "@/features/sales-order/model/sales-order.types";
import { salesOrderDuplicateItemMessage } from "@/features/sales-order/model/sales-order-line-uniqueness";
import { salesOrderOrderedQtyBelowFloorMessage } from "@/features/sales-order/model/sales-order-ordered-qty";

type Patch = components["schemas"]["SalesOrderPatchRequest"];
type HeaderPatch = components["schemas"]["SalesOrderHeaderPatchRequest"];
type LinePatch = components["schemas"]["SalesOrderLinePatchRequest"];
export type NewSalesOrderLineDraft = {
  key: string;
  itemId: string;
  orderedQty: string;
  unitPrice: string;
};

export function salesOrderHeaderFromDetail(
  order: SalesOrderDetail
): SalesOrderHeaderValues {
  return {
    partyValue: order.customerId ? `customer:${order.customerId}` : "",
    partyTypeLabel: order.customerId ? "Customer" : "",
    mobile: order.mobileNumber ?? "",
    referredBy: order.referredBy ?? "",
    salesExecutiveId: order.salesExecutiveId ?? "",
    backupExecutiveIds: order.backupExecutiveIds,
    isPosSale: order.isPosSale,
  };
}

export function salesOrderHeaderPatch(
  order: SalesOrderDetail,
  draft: SalesOrderHeaderValues
): HeaderPatch {
  const saved = salesOrderHeaderFromDetail(order);
  const patch: HeaderPatch = {};
  if (order.status === "draft" && draft.partyValue !== saved.partyValue)
    patch.customer_id = salesOrderPartyIds(draft.partyValue).customerId;
  if (draft.mobile.trim() !== saved.mobile.trim())
    patch.mobile_number = draft.mobile.trim() || null;
  if (draft.referredBy.trim() !== saved.referredBy.trim())
    patch.referred_by = draft.referredBy.trim() || null;
  if (draft.salesExecutiveId !== saved.salesExecutiveId)
    patch.sales_executive = draft.salesExecutiveId || null;
  if (
    JSON.stringify(draft.backupExecutiveIds) !==
    JSON.stringify(saved.backupExecutiveIds)
  )
    patch.backup_executive = draft.backupExecutiveIds.length
      ? draft.backupExecutiveIds
      : null;
  if (draft.isPosSale !== saved.isPosSale) patch.is_pos_sale = draft.isPosSale;
  return patch;
}

function validPrice(value: string) {
  return /^\d+(?:\.\d{1,2})?$/.test(value.trim());
}

export function buildSalesOrderPatch(
  order: SalesOrderDetail,
  header: SalesOrderHeaderValues,
  lineDrafts: Record<string, SalesOrderLineDraft>,
  removedIds: readonly string[],
  newLines: readonly NewSalesOrderLineDraft[]
): { ok: true; body: Patch } | { ok: false; message: string } {
  const headerPatch = salesOrderHeaderPatch(order, header);
  if ("customer_id" in headerPatch && !headerPatch.customer_id)
    return { ok: false, message: "Choose a customer." };
  if (
    "mobile_number" in headerPatch &&
    headerPatch.mobile_number &&
    !/^\d{10}$/.test(headerPatch.mobile_number)
  )
    return { ok: false, message: "Enter a 10-digit mobile number." };
  const lines: LinePatch[] = [];
  for (const line of order.lines) {
    if (removedIds.includes(line.id)) {
      lines.push({ id: line.id, remove: true });
      continue;
    }
    const draft = lineDrafts[line.id];
    if (!draft) continue;
    if (
      salesOrderLineIsService(line) &&
      draft.unitPrice.trim() !== line.unitPrice
    ) {
      if (!validPrice(draft.unitPrice))
        return { ok: false, message: "Enter a valid service price." };
      lines.push({
        id: line.id,
        unit_price: draft.unitPrice.trim(),
        remove: false,
      });
    } else if (
      !salesOrderLineIsService(line) &&
      draft.orderedQty.trim() !==
        formatInventoryQtyForFormInput(line.orderedQty)
    ) {
      if (!isPositiveInventoryQty(draft.orderedQty))
        return { ok: false, message: "Enter a positive ordered quantity." };
      const belowFloor = salesOrderOrderedQtyBelowFloorMessage(
        draft.orderedQty,
        line
      );
      if (belowFloor) return { ok: false, message: belowFloor };
      lines.push({
        id: line.id,
        ordered_qty: draft.orderedQty.trim(),
        remove: false,
      });
    }
  }
  for (const line of newLines) {
    if (
      !line.itemId.trim() &&
      !line.unitPrice.trim() &&
      (!line.orderedQty.trim() || line.orderedQty.trim() === "1")
    )
      continue;
    if (
      !line.itemId.trim() ||
      !isPositiveInventoryQty(line.orderedQty) ||
      !validPrice(line.unitPrice)
    ) {
      return {
        ok: false,
        message: "Complete the item, quantity and price for each new line.",
      };
    }
    lines.push({
      item_id: line.itemId.trim(),
      ordered_qty: line.orderedQty.trim(),
      unit_price: line.unitPrice.trim(),
      remove: false,
    });
  }
  const newItemIds = newLines.map((line) => line.itemId.trim()).filter(Boolean);
  if (newItemIds.length > 0) {
    const remainingItemIds = order.lines
      .filter((line) => !removedIds.includes(line.id))
      .map((line) => line.itemId);
    const duplicateMessage = salesOrderDuplicateItemMessage([
      ...remainingItemIds,
      ...newItemIds,
    ]);
    if (duplicateMessage) return { ok: false, message: duplicateMessage };
  }
  const body: Patch = {};
  if (Object.keys(headerPatch).length) body.header = headerPatch;
  if (lines.length) body.lines = lines;
  return { ok: true, body };
}
