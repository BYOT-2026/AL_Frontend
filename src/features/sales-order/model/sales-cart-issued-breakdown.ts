import {
  inventoryQtyAfterDeduction,
  sumInventoryQtyStrings,
} from "@/lib/inventory/inventory-qty-math";
import type { FacilityBreakdownLocation } from "@/lib/inventory/facility-breakdown";
import type { SalesCartLine } from "@/features/sales-order/model/sales-cart";
import type { SalesOrderReturn } from "@/features/sales-order/model/sales-order-returns";

export type SalesCartIssuedBreakdownRow = {
  id: string;
  name: string;
  kind?: "store" | "warehouse";
  out: string;
  returned: string;
  net: string;
};

export type SalesCartIssuedBreakdown = {
  rows: SalesCartIssuedBreakdownRow[];
  out: string;
  returned: string;
  net: string;
};

function qtyOrZero(value: string | null | undefined): string {
  return sumInventoryQtyStrings([value ?? "0"]) ?? "0";
}

export function salesCartIssuedBreakdown({
  line,
  locations,
  returns,
}: {
  line: Pick<SalesCartLine, "item_id" | "issued_facilities">;
  locations: readonly FacilityBreakdownLocation[];
  returns: readonly SalesOrderReturn[];
}): SalesCartIssuedBreakdown {
  const facilities = new Map<
    string,
    {
      name: string;
      kind?: "store" | "warehouse";
      out: string;
      returned: string[];
    }
  >();

  for (const location of locations) {
    facilities.set(location.id, {
      name: location.name,
      kind: location.kind,
      out: "0",
      returned: [],
    });
  }

  for (const facility of line.issued_facilities) {
    const current = facilities.get(facility.facility_id);
    facilities.set(facility.facility_id, {
      name: current?.name ?? facility.facility_name,
      kind: current?.kind,
      out: qtyOrZero(facility.qty),
      returned: current?.returned ?? [],
    });
  }

  for (const entry of returns) {
    if (entry.status !== "approved") continue;
    for (const returned of entry.lines) {
      if (
        returned.item_id !== line.item_id ||
        returned.source_type === "service_accessory"
      ) {
        continue;
      }
      const current = facilities.get(returned.facility_id);
      facilities.set(returned.facility_id, {
        name: current?.name ?? returned.facility_name,
        kind: current?.kind,
        out: current?.out ?? "0",
        returned: [...(current?.returned ?? []), returned.qty],
      });
    }
  }

  const rows = [...facilities.entries()].map(([id, facility]) => {
    const returned = sumInventoryQtyStrings(facility.returned) ?? "0";
    const net = inventoryQtyAfterDeduction(facility.out, returned) ?? "0";
    return {
      id,
      name: facility.name,
      kind: facility.kind,
      out: facility.out,
      returned,
      net,
    };
  });

  const out = sumInventoryQtyStrings(rows.map((row) => row.out)) ?? "0";
  const returned =
    sumInventoryQtyStrings(rows.map((row) => row.returned)) ?? "0";
  const net = inventoryQtyAfterDeduction(out, returned) ?? "0";
  return { rows, out, returned, net };
}
