import { salesReturnQuantityMessage } from "@/features/sales-order/model/sales-order-return-eligibility";
import { isApiError } from "@/lib/api/errors";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import { inventoryQtyAfterDeduction } from "@/lib/inventory/inventory-qty-math";

function returnStockDetail(
  details: readonly Record<string, unknown>[] | undefined
): { itemId: string; unallocatedQty: string } | null {
  if (!details) return null;
  for (const entry of details) {
    if (
      typeof entry.item_id === "string" &&
      typeof entry.unallocated_qty === "string"
    ) {
      return { itemId: entry.item_id, unallocatedQty: entry.unallocated_qty };
    }
  }
  return null;
}

export function salesOrderReturnRefusalMessage(
  error: unknown,
  input: {
    kind: "material_return" | "sales_return";
    items: readonly { value: string; label: string }[];
    lines: readonly { itemId: string; quantity: string }[];
  }
): string {
  if (!isApiError(error)) return userFacingApiMessage(error);
  const detail = returnStockDetail(error.details);
  if (!detail) return userFacingApiMessage(error);

  const itemName =
    input.items.find((item) => item.value === detail.itemId)?.label ??
    detail.itemId;
  const matching = input.lines.filter((line) => line.itemId === detail.itemId);
  if (matching.length === 1) {
    const requested = matching[0]?.quantity ?? "";
    const remaining = inventoryQtyAfterDeduction(
      requested,
      detail.unallocatedQty
    );
    if (remaining !== null) {
      return input.kind === "sales_return"
        ? salesReturnQuantityMessage(itemName, requested, remaining)
        : `Cannot return ${formatInventoryQtyForDisplay(requested)} ${itemName}; only ${formatInventoryQtyForDisplay(remaining)} unbilled units remain.`;
    }
  }

  return `Cannot return ${itemName}; ${formatInventoryQtyForDisplay(detail.unallocatedQty)} could not be allocated from eligible stock.`;
}
