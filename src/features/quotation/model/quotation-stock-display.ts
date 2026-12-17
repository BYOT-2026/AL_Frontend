import type { StockBalance } from "@/features/quotation/model/quotation.types";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import {
  inventoryQtyDelta,
  isPositiveInventoryQty,
  sumInventoryQtyStrings,
} from "@/lib/inventory/inventory-qty-math";

export function sumStockOnHand(stock: readonly StockBalance[]): string {
  const total = sumInventoryQtyStrings(stock.map((row) => row.on_hand));
  return formatInventoryQtyForDisplay(total ?? "0");
}

export function quotationShortageQty(
  lineQty: string,
  stock: readonly StockBalance[]
): string | null {
  const available = sumStockOnHand(stock);
  const shortage = inventoryQtyDelta(lineQty, available);
  if (!shortage || !isPositiveInventoryQty(shortage)) return null;
  return formatInventoryQtyForDisplay(shortage);
}