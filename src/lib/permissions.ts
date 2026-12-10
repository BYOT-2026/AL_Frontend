/**
 * Permission keys used in UI gates — subset of the backend catalogue.
 * `/me` may return additional keys; `hasPermission` checks the live list.
 */
export const PERMISSION_KEYS = [
  "grn.manage",
  "login.view",
  "master.edit",
  "master.view",
  "purchase_order.submit",
  "purchase_queue.work",
  "quotation.below_dlp.approve",
  "quotation.create",
  "return.process",
  "roles.manage",
  "sales_order.create",
  "sales_order.edit",
  "stock.adjust",
  "stock.view",
  "users.manage",
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

export function isPermissionKey(value: string): value is PermissionKey {
  return (PERMISSION_KEYS as readonly string[]).includes(value);
}

export function hasPermissionKey(
  permissions: readonly string[],
  key: PermissionKey
): boolean {
  return permissions.includes(key);
}