import type {
  PurchaseListItem,
  PurchaseQueueItem,
} from "@/features/purchase-list/model/purchase-list.types";

type PurchaseItemIdentity = Pick<
  PurchaseListItem,
  "itemCode" | "itemName" | "itemId"
>;

function purchaseItemCodeFromIdentity(row: PurchaseItemIdentity): string {
  const code = row.itemCode?.trim() ?? "";
  return code !== "" ? code : "—";
}

function purchaseItemNameFromIdentity(row: PurchaseItemIdentity): string {
  const name = row.itemName?.trim() ?? "";
  return name !== "" ? name : "—";
}

export function formatPurchaseListIdForDisplay(
  batchNo: string | null | undefined
): string {
  const trimmed = (batchNo ?? "").trim();
  return trimmed === "" ? "—" : trimmed.toUpperCase();
}

/** Submitted tab — batch submit timestamp from the API (ISO string). */
export function formatPurchaseListSubmittedAtForDisplay(
  value: string | null | undefined
): string {
  const raw = value?.trim() ?? "";
  if (raw === "") return "—";
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return raw;
  return new Date(parsed).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatPurchaseListSourceType(sourceType: string): string {
  const normalized = sourceType.trim().toLowerCase().replace(/\s+/g, "_");
  if (normalized === "sales_order" || normalized === "salesorder") {
    return "Sales Order";
  }
  if (normalized === "manual") return "Manual";
  if (sourceType.trim() === "") return "—";
  return sourceType;
}

export function purchaseListCustomerName(row: PurchaseListItem): string {
  const name = row.customerName?.trim() ?? "";
  return name !== "" ? name : "—";
}

export function purchaseListSalesExecutiveName(row: PurchaseListItem): string {
  const name = row.salesExecutiveName?.trim() ?? "";
  return name !== "" ? name : "—";
}

export function purchaseListItemCodeLabel(row: PurchaseListItem): string {
  return purchaseItemCodeFromIdentity(row);
}

export function purchaseListItemNameLabel(row: PurchaseListItem): string {
  return purchaseItemNameFromIdentity(row);
}

export type PurchaseListItemDetailsDisplay = {
  title: string;
  meta: string;
};

export function purchaseListItemDetailsFromRow(
  row: PurchaseItemIdentity
): PurchaseListItemDetailsDisplay {
  return {
    title: purchaseItemNameFromIdentity(row),
    meta: purchaseItemCodeFromIdentity(row),
  };
}

export function purchaseQueueItemCodeLabel(row: PurchaseQueueItem): string {
  return purchaseItemCodeFromIdentity(row);
}

export function purchaseQueueItemNameLabel(row: PurchaseQueueItem): string {
  return purchaseItemNameFromIdentity(row);
}