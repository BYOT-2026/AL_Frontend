import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";

export function purchaseListItemMatchesSearch(
  row: PurchaseListItem,
  query: string
): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const haystack = [
    row.itemName,
    row.itemCode,
    row.plant,
    row.sourceType,
    row.itemId,
    row.batchNo,
    row.submittedAt,
    row.customerName,
    row.salesExecutiveName,
    ...row.salesOrders.flatMap((so) => [
      so.salesOrderNumber,
      so.customerName,
      so.salesExecutiveName,
    ]),
  ]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}