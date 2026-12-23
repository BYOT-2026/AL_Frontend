import {
  inventoryQtyDelta,
  isPositiveInventoryQty,
} from "@/lib/inventory/inventory-qty-math";
import type { SalesCartLine } from "@/features/sales-order/model/sales-cart";

export function salesCartQuantityPreview(
  cart: Pick<
    SalesCartLine,
    | "ordered_qty"
    | "issued_qty"
    | "available_stock"
    | "pending_qty"
    | "shortage_qty"
  >,
  orderedQty: string
): { estimated: boolean; pending: string | null; shortage: string | null } {
  if (inventoryQtyDelta(orderedQty, cart.ordered_qty) === "0") {
    return {
      estimated: false,
      pending: cart.pending_qty,
      shortage: cart.shortage_qty,
    };
  }
  if (!isPositiveInventoryQty(orderedQty)) {
    return { estimated: true, pending: null, shortage: null };
  }
  const remaining = inventoryQtyDelta(orderedQty, cart.issued_qty);
  if (remaining === null)
    return { estimated: true, pending: null, shortage: null };
  const pending = isPositiveInventoryQty(remaining) ? remaining : "0";
  const gap = inventoryQtyDelta(pending, cart.available_stock);
  return {
    estimated: true,
    pending,
    shortage: gap === null ? null : isPositiveInventoryQty(gap) ? gap : "0",
  };
}

export function draftCartStockPreview(
  orderedQty: string,
  available: string
): { pending: string; shortage: string } {
  const pending = isPositiveInventoryQty(orderedQty) ? orderedQty.trim() : "0";
  const gap = inventoryQtyDelta(pending, available);
  return {
    pending,
    shortage: gap !== null && isPositiveInventoryQty(gap) ? gap : "0",
  };
}
