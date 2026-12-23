import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { SalesCartSummaryView } from "@/features/sales-order/components/sales-cart-summary";

describe("Sales Cart summary", () => {
  it("displays totals and progress provided by the backend", () => {
    render(
      <SalesCartSummaryView
        summary={{
          sales_order_value: "987654321012.34",
          issued_value: "451.20",
          final_order_value: "99.75",
          payment_received: "11.10",
          final_order_outstanding: "87.65",
          fulfilment_progress: "14.25",
          billing_progress: "19.80",
          collection_progress: "88.00",
        }}
      />
    );
    expect(screen.getByText("₹9,87,65,43,21,012.34")).toBeInTheDocument();
    expect(screen.getByText("₹87.65")).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "Fulfilment" })
    ).toHaveAttribute("aria-valuenow", "14.25");
    expect(screen.getByText("Accessories Deducted")).toBeVisible();
    expect(screen.getByText("0")).toBeVisible();
  });

  it("shows the deducted accessory total and breakdown from the cart", async () => {
    const user = userEvent.setup();
    render(
      <SalesCartSummaryView
        summary={{
          sales_order_value: "100.00",
          issued_value: "0.00",
          final_order_value: "0.00",
          payment_received: "0.00",
          final_order_outstanding: "0.00",
          fulfilment_progress: "0.00",
          billing_progress: "0.00",
          collection_progress: "0.00",
        }}
        accessories={[
          { item_id: "acc-1", item_name: "Fitting", qty: "2.000" },
          { item_id: "acc-2", item_name: "Wire", qty: "3.000" },
        ]}
      />
    );
    await user.click(
      screen.getByRole("button", {
        name: "Accessories Deducted: 5. View breakdown",
      })
    );
    expect(await screen.findByText("Fitting")).toBeVisible();
    expect(screen.getByText("Wire")).toBeVisible();
    expect(screen.getByText("3")).toBeVisible();
  });
});
