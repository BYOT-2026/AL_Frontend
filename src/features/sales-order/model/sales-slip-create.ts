import type { IssueStock, SalesCartLine } from "@/features/sales-order/model/sales-cart";
import type { IssueDraft } from "@/features/sales-order/model/sales-issue-draft";
import {
  salesOrderLineIsService,
  type SalesOrderLine,
} from "@/features/sales-order/model/sales-order.types";
import {
  inventoryQtyDelta,
  isPositiveInventoryQty,
  sumInventoryQtyStrings,
} from "@/lib/inventory/inventory-qty-math";

export type SlipFacilityColumn = {
  facilityId: string;
  facilityName: string;
  kind?: "store" | "warehouse";
};

export type SlipKnownFacility = {
  id: string;
  name: string;
  kind?: "store" | "warehouse";
};

function facilityRank(column: SlipFacilityColumn): number {
  if (column.kind === "warehouse") return 0;
  if (column.kind === "store") return 1;
  const key = column.facilityName.trim().toLowerCase();
  if (key === "warehouse" || key.startsWith("warehouse")) return 0;
  if (key === "store" || key.startsWith("store")) return 1;
  return 2;
}

function rememberFacility(
  byId: Map<string, SlipFacilityColumn>,
  facilityId: string,
  facilityName: string,
  kind?: "store" | "warehouse"
) {
  const current = byId.get(facilityId);
  byId.set(facilityId, {
    facilityId,
    facilityName: current?.facilityName || facilityName,
    kind: current?.kind ?? kind,
  });
}

/** Every facility the slip can issue from, including locations with zero stock. */
export function slipFacilityColumns(
  cartLines: readonly SalesCartLine[] | undefined,
  inventory: readonly IssueStock[],
  knownFacilities: readonly SlipKnownFacility[] = []
): SlipFacilityColumn[] {
  const byId = new Map<string, SlipFacilityColumn>();
  for (const facility of knownFacilities) {
    rememberFacility(byId, facility.id, facility.name, facility.kind);
  }
  for (const item of inventory) {
    for (const facility of item.facilities) {
      rememberFacility(byId, facility.facilityId, facility.facilityName);
    }
  }
  for (const line of cartLines ?? []) {
    for (const facility of [
      ...line.available_facilities,
      ...line.issued_facilities,
    ]) {
      rememberFacility(byId, facility.facility_id, facility.facility_name);
    }
  }
  return [...byId.values()].sort(
    (left, right) =>
      facilityRank(left) - facilityRank(right) ||
      left.facilityName.localeCompare(right.facilityName)
  );
}

export function slipLinePendingQty(
  line: SalesOrderLine,
  cartLine: SalesCartLine | undefined
): string {
  if (cartLine?.pending_qty) return cartLine.pending_qty;
  const remaining = inventoryQtyDelta(line.orderedQty, line.issuedQty);
  return remaining && isPositiveInventoryQty(remaining) ? remaining : "0";
}

export function slipFacilityAvailableQty(
  itemId: string,
  facilityId: string,
  cartLine: SalesCartLine | undefined,
  inventory: readonly IssueStock[]
): string {
  const fromCart = cartLine?.available_facilities.find(
    (facility) => facility.facility_id === facilityId
  );
  if (fromCart) return fromCart.qty;
  const stock = inventory.find((item) => item.itemId === itemId);
  return (
    stock?.facilities.find((facility) => facility.facilityId === facilityId)
      ?.onHand ?? "0"
  );
}

export function allocationTotal(values: Record<string, string>): string {
  return (
    sumInventoryQtyStrings(
      Object.values(values).map((qty) => (qty.trim() === "" ? "0" : qty))
    ) ?? "0"
  );
}

export function slipCreateTotals(
  lines: readonly SalesOrderLine[],
  draft: IssueDraft,
  columns: readonly SlipFacilityColumn[]
): { byFacility: Record<string, string>; totalQty: string; itemCount: number } {
  const byFacility: Record<string, string> = {};
  for (const column of columns) {
    const parts: string[] = [];
    for (const line of lines) {
      const entry = draft[line.id];
      if (!entry) continue;
      if (salesOrderLineIsService(line)) {
        if (entry.noAccessories) continue;
        for (const facilityMap of Object.values(entry.accessories)) {
          parts.push(facilityMap[column.facilityId] ?? "0");
        }
      } else {
        parts.push(entry.allocations[column.facilityId] ?? "0");
      }
    }
    byFacility[column.facilityId] = sumInventoryQtyStrings(parts) ?? "0";
  }
  return {
    byFacility,
    totalQty: sumInventoryQtyStrings(Object.values(byFacility)) ?? "0",
    itemCount: lines.filter((line) => draft[line.id]).length,
  };
}

export function slipFacilityQtyError(
  qty: string,
  available: string
): string | null {
  const trimmed = qty.trim();
  if (trimmed === "") return null;
  if (!isPositiveInventoryQty(trimmed) && trimmed !== "0") {
    return "Enter a valid quantity";
  }
  const over = inventoryQtyDelta(trimmed, available);
  if (over !== null && isPositiveInventoryQty(over)) {
    return `Max ${available}`;
  }
  return null;
}

export function slipPendingQtyError(
  issued: string,
  pending: string
): string | null {
  const over = inventoryQtyDelta(issued, pending);
  if (over !== null && isPositiveInventoryQty(over)) {
    return `Exceeds pending (${pending})`;
  }
  return null;
}