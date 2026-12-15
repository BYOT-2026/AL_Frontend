import {
  inventoryQtyDelta,
  isZeroInventoryQty,
} from "@/lib/inventory/inventory-qty-math";

/** Display formatting for API quantity strings (on hand, deltas). */
export function formatInventoryQtyForDisplay(
  qty: string | null | undefined
): string {
  if (qty == null || qty.trim() === "") return "—";
  const trimmed = qty.trim();
  if (!trimmed.includes(".")) return trimmed;
  return trimmed.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
}

/** Editable form fields: strip trailing zeros; empty stays empty. */
export function formatInventoryQtyForFormInput(
  qty: string | null | undefined
): string {
  if (qty == null || qty.trim() === "") return "";
  const display = formatInventoryQtyForDisplay(qty);
  return display === "—" ? qty.trim() : display;
}

/** Signed delta for lists and read-only views (`+2`, `-1.5`, `0`). */
export function formatSignedInventoryQtyForDisplay(
  qty: string | null | undefined
): string {
  if (qty == null || qty.trim() === "") return "—";
  const trimmed = qty.trim();
  if (isZeroInventoryQty(trimmed)) return "0";
  const formatted = formatInventoryQtyForDisplay(trimmed);
  if (formatted === "—") return "—";
  return formatted.startsWith("-") ? formatted : `+${formatted}`;
}

/** Live deferred qty for adjustment UI: after − before, with explicit sign. */
export function formatInventoryDeferredQtyForDisplay(
  afterQty: string,
  beforeQty: string
): string {
  const delta = inventoryQtyDelta(afterQty.trim(), beforeQty.trim());
  if (delta === null) return "—";
  if (isZeroInventoryQty(delta)) return "0";
  const formatted = formatInventoryQtyForDisplay(delta);
  if (formatted === "—") return "—";
  return formatted.startsWith("-") ? formatted : `+${formatted}`;
}