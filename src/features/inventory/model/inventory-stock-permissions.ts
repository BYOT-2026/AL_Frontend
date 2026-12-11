import type { PermissionKey } from "@/lib/permissions";

type HasPermission = (key: PermissionKey) => boolean;

/** Adjustments tab: `stock.view` or `stock.adjust` (product permission matrix). */
export function canAccessStockAdjustmentsTab(hasPermission: HasPermission): boolean {
  return hasPermission("stock.view") || hasPermission("stock.adjust");
}

/** Create adjustment: `stock.adjust` only. */
export function canCreateStockAdjustment(hasPermission: HasPermission): boolean {
  return hasPermission("stock.adjust");
}

/** Transfers tab and `GET/POST /api/v1/transfers`. */
export function canAccessStockTransfersTab(hasPermission: HasPermission): boolean {
  return hasPermission("stock.transfer");
}

/** Create transfer: `stock.transfer` only. */
export function canCreateStockTransfer(hasPermission: HasPermission): boolean {
  return hasPermission("stock.transfer");
}

/** Line tabs (List | Adjustments | Transfers) — omit when user only has the list. */
export function showInventoryStockTabGroup(hasPermission: HasPermission): boolean {
  return (
    canAccessStockAdjustmentsTab(hasPermission) ||
    canAccessStockTransfersTab(hasPermission)
  );
}