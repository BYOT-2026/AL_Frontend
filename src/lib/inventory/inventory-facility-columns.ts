import type { InventoryFacility } from "@/features/inventory/model/inventory.types";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";

export type InventoryFacilityColumnSource = {
  id: string;
  name: string;
  kind: "store" | "warehouse";
};

export type InventoryFacilityColumn = {
  facilityId: string;
  name: string;
};

/** One table column per facility (order: warehouses, then stores, by name). */
function normalizeFacilityKind(kind: string): "store" | "warehouse" {
  return kind.trim().toLowerCase() === "warehouse" ? "warehouse" : "store";
}

/** When facilities master is unavailable, derive columns from inventory row payloads. */
export function buildInventoryFacilityColumnsFromItems(
  items: readonly { facilities: readonly InventoryFacility[] }[]
): InventoryFacilityColumn[] {
  const sources = new Map<string, InventoryFacilityColumnSource>();
  for (const item of items) {
    for (const row of item.facilities) {
      if (!sources.has(row.facilityId)) {
        sources.set(row.facilityId, {
          id: row.facilityId,
          name: row.facilityName,
          kind: normalizeFacilityKind(row.facilityKind),
        });
      }
    }
  }
  return buildInventoryFacilityColumns([...sources.values()]);
}

export function buildInventoryFacilityColumns(
  facilities: readonly InventoryFacilityColumnSource[]
): InventoryFacilityColumn[] {
  return [...facilities]
    .sort((left, right) => {
      if (left.kind !== right.kind) {
        return left.kind === "warehouse" ? -1 : 1;
      }
      return left.name.localeCompare(right.name, undefined, { sensitivity: "base" });
    })
    .map((facility) => ({
      facilityId: facility.id,
      name: facility.name,
    }));
}

/** `on_hand` for a single facility id on an inventory row (sums if API repeats an id). */
export function onHandAtFacilityId(
  facilities: readonly InventoryFacility[],
  facilityId: string
): string {
  const matching = facilities.filter(
    (row) => row.facilityId === facilityId
  );
  if (matching.length === 0) return "—";
  if (matching.length === 1) {
    return formatInventoryQtyForDisplay(matching[0].onHand);
  }

  let sum = 0;
  for (const row of matching) {
    const parsed = Number(row.onHand);
    if (!Number.isFinite(parsed)) return "—";
    sum += parsed;
  }
  return formatInventoryQtyForDisplay(String(sum));
}