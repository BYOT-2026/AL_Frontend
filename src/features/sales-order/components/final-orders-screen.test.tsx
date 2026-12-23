import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FinalOrdersScreen } from "@/features/sales-order/components/final-orders-screen";

describe("FinalOrdersScreen", () => {
  it("shows the list columns from the final order API", () => {
    render(
      <FinalOrdersScreen
        items={[
          {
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
            total_amount: "1000.00",
            tally_invoice_no: null,
            created_at: "2026-12-22T00:00:00Z",
          },
        ]}
        total={1}
      />
    );

    expect(screen.getByText("FO-26-27-004")).toBeVisible();
    expect(
      screen.getByRole("columnheader", { name: "From sale order" })
    ).toBeVisible();
    expect(screen.getByText("SO-26-27-001")).toBeVisible();
    expect(screen.getByText("Acme")).toBeVisible();
    expect(screen.getByText("Billed")).toBeVisible();
    expect(screen.getByRole("link", { name: "Tag" })).toHaveAttribute(
      "href",
      "/selling-final-orders/fo-id?tab=billing"
    );
    expect(screen.queryByRole("columnheader", { name: "Action" })).toBeNull();
  });

  it("shows loading, empty, and error states", () => {
    const { rerender } = render(
      <FinalOrdersScreen items={[]} total={0} isLoading />
    );
    expect(screen.getByText("Loading…")).toBeVisible();

    rerender(<FinalOrdersScreen items={[]} total={0} />);
    expect(screen.getByText("No final orders yet.")).toBeVisible();

    rerender(
      <FinalOrdersScreen
        items={[]}
        total={0}
        isError
        errorMessage="Could not reach the server."
      />
    );
    expect(screen.getByText("Could not load final orders")).toBeVisible();
    expect(screen.getByText("Could not reach the server.")).toBeVisible();
  });

  it("shows Invoiced for a submitted final order", () => {
    render(
      <FinalOrdersScreen
        items={[
          {
            id: "fo-id",
            final_order_number: "fo-26-27-004",
            sales_order_id: "so-id",
            sales_order_number: "so-26-27-001",
            reference_id: "ref-1",
            customer_name: "Acme",
            sales_executive_name: "Adarsh",
            billing_scope: "slip",
            status: "submitted",
            bill_date: "2026-12-22",
            total_amount: "1000.00",
            tally_invoice_no: "TALLY/001",
            created_at: "2026-12-22T00:00:00Z",
          },
        ]}
        total={1}
      />
    );

    expect(screen.getByText("Invoiced")).toBeVisible();
    expect(screen.getByRole("link", { name: "View" })).toHaveAttribute(
      "href",
      "/selling-final-orders/fo-id"
    );
  });
});
