import { describe, expect, it } from "vitest";

import { salesCartIssuedBreakdown } from "@/features/sales-order/model/sales-cart-issued-breakdown";
import type { SalesOrderReturn } from "@/features/sales-order/model/sales-order-returns";

const approvedReturn: SalesOrderReturn = {
  id: "ret-1",
  sales_order_id: "so-1",
  reference_id: "ref-1",
  final_order_id: null,
  return_number: "MR-1",
  kind: "material_return",
  status: "approved",
  return_date: "2026-12-22",
  remarks: null,
  created_at: "2026-12-22T00:00:00Z",
  decided_at: null,
  decided_by: null,
  decision_reason: null,
  approval_id: null,
  lines: [
    {
      id: "ret-line-1",
      item_id: "item-1",
      item_name: "Panel Light",
      uom: "PCS",
      facility_id: "store",
      facility_name: "Store 1",
      qty: "20.000",
      source_type: "dc_line",
      source_id: "slip-line-1",
      source_document_number: "DC-1",
    },
  ],
};

describe("sales cart issued breakdown", () => {
  it("shows out, returned and net for each facility", () => {
    expect(
      salesCartIssuedBreakdown({
        line: {
          item_id: "item-1",
          issued_facilities: [
            {
              facility_id: "store",
              facility_name: "Store 1",
              qty: "100.000",
            },
          ],
        },
        locations: [
          { id: "store", name: "Store 1", kind: "store" },
          { id: "warehouse", name: "Warehouse", kind: "warehouse" },
        ],
        returns: [approvedReturn],
      })
    ).toEqual({
      rows: [
        {
          id: "store",
          name: "Store 1",
          kind: "store",
          out: "100",
          returned: "20",
          net: "80",
        },
        {
          id: "warehouse",
          name: "Warehouse",
          kind: "warehouse",
          out: "0",
          returned: "0",
          net: "0",
        },
      ],
      out: "100",
      returned: "20",
      net: "80",
    });
  });

  it("ignores pending returns and accessory lines", () => {
    const result = salesCartIssuedBreakdown({
      line: {
        item_id: "item-1",
        issued_facilities: [
          { facility_id: "store", facility_name: "Store 1", qty: "10.000" },
        ],
      },
      locations: [{ id: "store", name: "Store 1" }],
      returns: [
        { ...approvedReturn, status: "pending_approval" },
        {
          ...approvedReturn,
          id: "ret-2",
          lines: [
            {
              ...approvedReturn.lines[0],
              source_type: "service_accessory",
            },
          ],
        },
      ],
    });
    expect(result.returned).toBe("0");
    expect(result.net).toBe("10");
  });
});
