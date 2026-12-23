import {
  salesOrderLineIsService,
  type SalesOrderLine,
} from "@/features/sales-order/model/sales-order.types";
import {
  goodsAllocationLine,
  type FinalOrderRequest,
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

function accessoryQuantitiesFromDraft(
  accessories: Record<string, Record<string, string>>
) {
  return Object.entries(accessories).flatMap(([item_id, facilityMap]) =>
    Object.entries(facilityMap)
      .filter(([, qty]) => isPositiveInventoryQty(qty))
      .map(([facility_id, qty]) => ({ item_id, facility_id, qty }))
  );
}

export function issueLinesFromDraft(
  lines: readonly SalesOrderLine[],
  draft: IssueDraft,
  skipServiceLineIds: ReadonlySet<string> = new Set()
): SlipLineRequest[] {
  return lines.flatMap((line) => {
    const entry = draft[line.id];
    if (!entry) return [];
    if (!salesOrderLineIsService(line)) {
      const request = goodsAllocationLine(line.id, entry.allocations);
      return request ? [request] : [];
    }
    if (skipServiceLineIds.has(line.id)) return [];
    const accessories = accessoryQuantitiesFromDraft(entry.accessories);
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

export function extraSlipAccessoriesFromDraft(
  lines: readonly SalesOrderLine[],
  draft: IssueDraft,
  issuedSlipLineIds: ReadonlyMap<string, string>
): NonNullable<FinalOrderRequest["extra_slip_accessories"]> {
  return lines.flatMap((line) => {
    if (!salesOrderLineIsService(line)) return [];
    const slipLineId = issuedSlipLineIds.get(line.id);
    const entry = draft[line.id];
    if (!slipLineId || !entry) return [];
    const accessories = accessoryQuantitiesFromDraft(entry.accessories);
    if (accessories.length === 0) return [];
    return [{ sales_slip_line_id: slipLineId, accessories }];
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
