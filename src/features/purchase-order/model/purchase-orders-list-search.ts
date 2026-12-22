import type { PurchaseOrderListItem } from "@/features/purchase-order/model/purchase-order.types";

export function purchaseOrderListItemMatchesSearch(
  row: PurchaseOrderListItem,
  query: string
): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [
    row.poNo,
    row.supplierName,
    row.status,
    row.poDate,
    row.createdByName,
    row.latestRemark,
  ]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}