import { isZeroInventoryQty } from "@/lib/inventory/inventory-qty-math";

export type FacilityBreakdownLocation = {
  id: string;
  name: string;
  kind?: "store" | "warehouse";
};

export type FacilityBreakdownQuantity = FacilityBreakdownLocation & {
  quantity: string | null;
};

export type FacilityBreakdownDirectory = {
  locations: readonly FacilityBreakdownLocation[];
  status: "ready" | "loading" | "unavailable";
};

export function buildFacilityBreakdown(
  locations: readonly FacilityBreakdownLocation[],
  quantities: readonly FacilityBreakdownQuantity[]
): FacilityBreakdownQuantity[] {
  const rows = new Map<string, FacilityBreakdownQuantity>();
  for (const location of locations) {
    rows.set(location.id, { ...location, quantity: null });
  }
  for (const entry of quantities) {
    const location = rows.get(entry.id);
    rows.set(entry.id, {
      ...entry,
      ...location,
      quantity:
        entry.quantity === null || isZeroInventoryQty(entry.quantity)
          ? null
          : entry.quantity,
    });
  }
  return [...rows.values()];
}

export function withKnownFacilities(
  directory: FacilityBreakdownDirectory | undefined,
  knownLocations: readonly FacilityBreakdownLocation[]
): FacilityBreakdownDirectory {
  const locations = new Map(
    (directory?.locations ?? []).map((location) => [location.id, location])
  );
  for (const location of knownLocations) {
    if (!locations.has(location.id)) locations.set(location.id, location);
  }
  return {
    locations: [...locations.values()],
    status: directory?.status ?? "unavailable",
  };
}
