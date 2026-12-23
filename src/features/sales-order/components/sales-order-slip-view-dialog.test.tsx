import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SalesOrderSlipViewDialog } from "@/features/sales-order/components/sales-order-slip-view-dialog";
import type { SlipDetail } from "@/features/sales-order/model/sales-fulfillment";

const slip: SlipDetail = {
  id: "slip-1",
  sales_order_id: "so-1",
  reference_id: "ref-1",
  slip_number: "dc-001",
  kind: "dc",
  status: "issued",
  issue_date: "2026-12-22",
  expected_return_date: null,
  services_billed: false,
  created_at: "2026-12-22T00:00:00Z",
  remarks: null,
  follow_up_activity_id: null,
  lines: [
    {
      id: "slip-line-1",
      sales_order_line_id: "line-1",
      item_id: "item-1",
      item_name: "Pendant",
      uom: "PCS",
      line_kind: "goods",
      qty: "2.000",
      returned_qty: "0.000",
      billed_qty: "0.000",
      service_billed: false,
      no_accessories_used: false,
      allocations: [
        {
          facility_id: "store-1",
          facility_name: "Store 1",
          qty: "2.000",
        },
      ],
      accessories: [],
    },
  ],
};

describe("SalesOrderSlipViewDialog", () => {
  it("opens as a modal with every facility column", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <SalesOrderSlipViewDialog
        slip={slip}
        facilities={[
          { id: "wh-1", name: "Warehouse 1", kind: "warehouse" },
          { id: "store-1", name: "Store 1", kind: "store" },
        ]}
        canReviewBilling
        onReviewBilling={vi.fn()}
        onClose={onClose}
      />
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "DC-001" })).toBeInTheDocument();
    expect(screen.getByText("Warehouse 1")).toBeInTheDocument();
    expect(screen.getByText("Store 1")).toBeInTheDocument();
    const row = screen.getByRole("row", { name: /Pendant/ });
    const headers = screen.getAllByRole("columnheader");
    const cells = row.querySelectorAll("td");
    expect(
      cells[headers.findIndex((header) => header.textContent === "Store 1")]
    ).toHaveTextContent(/^2$/);
    expect(
      cells[headers.findIndex((header) => header.textContent === "Warehouse 1")]
    ).toHaveTextContent(/^0$/);
    expect(screen.queryByText("2.000")).not.toBeInTheDocument();
    expect(screen.queryByText("0.000")).not.toBeInTheDocument();
    expect(screen.getByText("Total Qty:")).toHaveTextContent("Total Qty: 2");
    expect(
      screen.getByText("Viewing recorded stock allocations", { exact: false })
    ).toBeInTheDocument();
    await user.click(screen.getAllByRole("button", { name: "Close" })[0]!);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("hides Review Billing on a fully returned slip", () => {
    render(
      <SalesOrderSlipViewDialog
        slip={{
          ...slip,
          status: "returned",
          lines: [{ ...slip.lines[0]!, returned_qty: "2.000" }],
        }}
        facilities={[{ id: "store-1", name: "Store 1", kind: "store" }]}
        canReviewBilling
        onReviewBilling={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(
      screen.queryByRole("button", { name: "Review Billing" })
    ).not.toBeInTheDocument();
  });
});
