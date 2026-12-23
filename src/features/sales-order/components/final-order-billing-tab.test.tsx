import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FinalOrderBillingTab } from "@/features/sales-order/components/final-order-billing-tab";
import type { FinalOrderDetail } from "@/features/sales-order/model/sales-fulfillment";

const detail: FinalOrderDetail = {
  id: "fo-id",
  final_order_number: "fo-26-27-004",
  sales_order_id: "so-id",
  sales_order_number: "so-26-27-001",
  reference_id: "ref-1",
  customer_name: "Acme",
  sales_executive_name: "Adarsh",
  billing_scope: "slip",
  status: "draft",
  bill_date: "2026-12-22",
  total_amount: "1180.00",
  tally_invoice_no: null,
  created_at: "2026-12-22T00:00:00Z",
  regular_slip_id: null,
  tally_invoice_date: null,
  submitted_at: null,
  lines: [
    {
      id: "line-1",
      sales_order_line_id: "so-line-1",
      sales_slip_line_id: null,
      item_id: "item-1",
      item_name: "Panel Light",
      uom: "PCS",
      source_kind: "stock",
      source_number: null,
      qty: "2.000",
      unit_price: "500.00",
      tax_rate: "18.00",
      line_total: "1180.00",
      returned_qty: "0.000",
    },
    {
      id: "line-2",
      sales_order_line_id: "so-line-2",
      sales_slip_line_id: null,
      item_id: "svc-1",
      item_name: "Installation",
      uom: "JOB",
      source_kind: "service",
      source_number: null,
      qty: "1.000",
      unit_price: "0.00",
      tax_rate: "18.00",
      line_total: "0.00",
      returned_qty: "0.000",
    },
  ],
  billing_lines: [
    {
      item_id: "item-1",
      item_name: "Panel Light",
      uom: "PCS",
      qty: "2.000",
      unit_price: "500.00",
      line_total: "1180.00",
      is_service: false,
      source_line_ids: ["line-1"],
    },
    {
      item_id: "svc-1",
      item_name: "Installation",
      uom: "JOB",
      qty: "1.000",
      unit_price: "0.00",
      line_total: "0.00",
      is_service: true,
      source_line_ids: ["line-2"],
    },
  ],
};

describe("FinalOrderBillingTab", () => {
  afterEach(() => {
    cleanup();
  });

  it("shows the billing table and Tally Mapper from the reference layout", () => {
    render(
      <FinalOrderBillingTab
        detail={detail}
        tallyNumber=""
        tallyDate="2026-12-22"
        busy={false}
        error=""
        dirty
        onTallyNumberChange={vi.fn()}
        onTallyDateChange={vi.fn()}
        onTag={vi.fn()}
      />
    );

    expect(screen.getByText("Panel Light")).toBeVisible();
    expect(screen.getByText("PCS")).toBeVisible();
    expect(screen.getByText("2")).toBeVisible();
    expect(screen.getByText("Installation")).toBeVisible();
    expect(screen.getByText("Total (incl. GST)")).toBeVisible();
    expect(screen.getByText("Tally Mapper")).toBeVisible();
    expect(screen.getByText("Not Mapped")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Tag Tally Invoice" })
    ).toBeDisabled();
  });

  it("shows the mapped invoice on a tagged draft", () => {
    render(
      <FinalOrderBillingTab
        detail={{
          ...detail,
          tally_invoice_no: "TALLY/001",
          tally_invoice_date: "2026-12-22",
        }}
        tallyNumber="TALLY/001"
        tallyDate="2026-12-22"
        busy={false}
        error=""
        dirty={false}
        onTallyNumberChange={vi.fn()}
        onTallyDateChange={vi.fn()}
        onTag={vi.fn()}
      />
    );

    expect(screen.getByText("TALLY/001")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Tag Tally Invoice" })
    ).toBeDisabled();
  });

  it("shows GST rate and GST value when Enable GST Breakdown is on", async () => {
    const user = userEvent.setup();
    render(
      <FinalOrderBillingTab
        detail={detail}
        tallyNumber=""
        tallyDate="2026-12-22"
        busy={false}
        error=""
        dirty
        onTallyNumberChange={vi.fn()}
        onTallyDateChange={vi.fn()}
        onTag={vi.fn()}
      />
    );

    expect(screen.queryByText("GST rate")).toBeNull();
    await user.click(
      screen.getByRole("checkbox", { name: "Enable GST Breakdown" })
    );
    expect(screen.getByText("GST rate")).toBeVisible();
    expect(screen.getByText("GST value")).toBeVisible();
    expect(screen.getAllByText("18%").length).toBeGreaterThan(0);
    expect(screen.getByText("180")).toBeVisible();
  });
});
