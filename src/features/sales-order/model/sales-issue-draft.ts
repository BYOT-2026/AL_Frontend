import {
  salesOrderLineIsService,
  type SalesOrderLine,
} from "@/features/sales-order/model/sales-order.types";
import {
  goodsAllocationLine,
  type SlipLineRequest,
} from "@/features/sales-order/model/sales-fulfillment";
import {
  isPositiveInventoryQty,
  isZeroInventoryQty,
} from "@/lib/inventory/inventory-qty-math";

export type IssueLineDraft = {
  allocations: Record<string, string>;
  noAccessories: boolean;
  accessories: Record<string, Record<string, string>>;
};
export type IssueDraft = Record<string, IssueLineDraft>;

export function issueLinesFromDraft(
  lines: readonly SalesOrderLine[],
  draft: IssueDraft
): SlipLineRequest[] {
  return lines.flatMap((line) => {
    const entry = draft[line.id];
    if (!entry) return [];
    if (!salesOrderLineIsService(line)) {
      const request = goodsAllocationLine(line.id, entry.allocations);
      return request ? [request] : [];
    }
    const accessories = Object.entries(entry.accessories).flatMap(
      ([item_id, facilityMap]) =>
        Object.entries(facilityMap)
          .filter(([, qty]) => isPositiveInventoryQty(qty))
          .map(([facility_id, qty]) => ({ item_id, facility_id, qty }))
    );
    if (!entry.noAccessories && accessories.length === 0) return [];
    return [
      {
        sales_order_line_id: line.id,
        qty: "1",
        no_accessories_used: entry.noAccessories,
        accessories: entry.noAccessories ? [] : accessories,
      },
    ];
  });
}

function invalidQuantity(value: string): boolean {
  return (
    value.trim() !== "" &&
    !isZeroInventoryQty(value) &&
    !isPositiveInventoryQty(value)
  );
}

export function issueDraftError(draft: IssueDraft): string | null {
  for (const entry of Object.values(draft)) {
    const allocations = Object.values(entry.allocations);
    const accessories = entry.noAccessories
      ? []
      : Object.values(entry.accessories).flatMap(Object.values);
    if ([...allocations, ...accessories].some(invalidQuantity)) {
      return "Enter valid nonnegative quantities (up to three decimal places).";
    }
  }
  return null;
}
