import { describe, expect, it } from "vitest";

import {
  salesOrderListPartyName,
  salesOrderListSalesExecutiveName,
} from "@/features/sales-order/model/sales-order-list-display";
import type { SalesOrderListItem } from "@/features/sales-order/model/sales-order.types";
import { formatSalesOrderNumberForDisplay } from "@/features/sales-order/model/format-sales-order-status";

const row: SalesOrderListItem = {
  id: "so-1",
  salesOrderNumber: "so-26-27-001",
  orderDate: "2026-12-21",
  status: "confirmed",
  refName: "211224AB001",
  customerId: "cust-1",
  customerName: null,
  leadName: null,
  quotationId: null,
  quotationNumber: null,
  mobileNumber: null,
  salesExecutiveId: null,
  salesExecutiveName: null,
  backupExecutiveIds: [],
  backupExecutiveNames: [],
};

describe("sales order list display", () => {
  it("shows the customer name from the list payload when present", () => {
    expect(
      salesOrderListPartyName({ ...row, customerName: "Acme Corp" })
    ).toBe("Acme Corp");
  });

  it("does not use ref_name as the party name", () => {
    expect(salesOrderListPartyName(row)).toBe("—");
  });

  it("uppercases the sales order number for display", () => {
    expect(formatSalesOrderNumberForDisplay("so-26-27-001")).toBe(
      "SO-26-27-001"
    );
  });

  it("shows sales_executive_name from the list payload when present", () => {
    expect(
      salesOrderListSalesExecutiveName({
        ...row,
        salesExecutiveName: "Jordan Manager",
      })
    ).toBe("Jordan Manager");
  });
});