import { sanitizePositiveInventoryQtyInput } from "@/lib/inventory/inventory-qty-math";

export function sanitizeSalesOrderLineQtyInput(value: string): string {
  return sanitizePositiveInventoryQtyInput(value);
}

/** Non-negative money string for unit price (up to two decimal places). */
export function sanitizeSalesOrderUnitPriceInput(value: string): string {
  const next = value.replace(/-/g, "").replace(/[^\d.]/g, "");
  const firstDot = next.indexOf(".");
  if (firstDot === -1) return next;
  const whole = next.slice(0, firstDot);
  const fraction = next
    .slice(firstDot + 1)
    .replace(/\./g, "")
    .slice(0, 2);
  if (next.includes(".") && fraction.length === 0 && !next.endsWith(".")) {
    return whole;
  }
  return `${whole}.${fraction}`;
}