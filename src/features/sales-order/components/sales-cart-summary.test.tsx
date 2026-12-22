import { render, screen } from "@testing-library/react";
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
  });
});
