import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import {
  inventoryQtyAfterDeduction,
  isNegativeInventoryQty,
  sumInventoryQtyStrings,
} from "@/lib/inventory/inventory-qty-math";

export type SalesReturnSourceLine = {
  item_id: string;
  source_kind: string;
  qty: string;
  returned_qty: string;
};

export function remainingSalesReturnQtyByItem(
  lines: readonly SalesReturnSourceLine[]
): Map<string, string> {
  const remaining = new Map<string, string[]>();
  for (const line of lines) {
    if (line.source_kind === "service") continue;
    const left = inventoryQtyAfterDeduction(line.qty, line.returned_qty);
    if (left === null || isNegativeInventoryQty(left)) continue;
    const current = remaining.get(line.item_id) ?? [];
    current.push(left);
    remaining.set(line.item_id, current);
  }
  return new Map(
    [...remaining].map(([itemId, values]) => [
      itemId,
      sumInventoryQtyStrings(values) ?? "0",
    ])
  );
}

export function salesReturnQuantityMessage(
  itemName: string,
  requested: string,
  remaining: string
): string {
  return `Cannot return ${formatInventoryQtyForDisplay(requested)} ${itemName}. Only ${formatInventoryQtyForDisplay(remaining)} units from submitted Final Orders are eligible for return. Draft Final Orders count as billed in the Quantity ledger and must be submitted before you can request a Sales Return.`;
}

export function salesReturnExceedsBilledMessage(
  lines: readonly { itemId: string; quantity: string }[],
  items: readonly { value: string; label: string }[],
  remainingByItem: ReadonlyMap<string, string>
): string | null {
  const requested = new Map<string, string[]>();
  for (const line of lines) {
    const current = requested.get(line.itemId) ?? [];
    current.push(line.quantity);
    requested.set(line.itemId, current);
  }
  for (const [itemId, quantities] of requested) {
    const total = sumInventoryQtyStrings(quantities);
    if (total === null) continue;
    const remaining = remainingByItem.get(itemId) ?? "0";
    const left = inventoryQtyAfterDeduction(remaining, total);
    if (left === null || !isNegativeInventoryQty(left)) continue;
    const itemName =
      items.find((item) => item.value === itemId)?.label ?? itemId;
    return salesReturnQuantityMessage(itemName, total, remaining);
  }
  return null;
}
