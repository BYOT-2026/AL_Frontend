import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { DocumentQuickLinksEdgePill } from "@/components/shared/document-quick-links-edge-pill";

describe("DocumentQuickLinksEdgePill", () => {
  afterEach(() => {
    cleanup();
  });

  it("opens the quick links panel from the edge notch", async () => {
    const user = userEvent.setup();
    render(
      <DocumentQuickLinksEdgePill
        links={[
          {
            id: "sales_order-so-1",
            label: "SO-26-27-001",
            href: "/selling-sales-orders/so-1",
          },
          {
            id: "final_order-fo-2",
            label: "FO-26-27-002",
            href: "/selling-final-orders/fo-2",
          },
        ]}
      />
    );

    expect(
      screen.queryByRole("link", { name: /SO-26-27-001/ })
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Quick links" }));

    expect(screen.getByRole("link", { name: /SO-26-27-001/ })).toHaveAttribute(
      "href",
      "/selling-sales-orders/so-1"
    );
    expect(screen.getByRole("link", { name: /FO-26-27-002/ })).toHaveAttribute(
      "href",
      "/selling-final-orders/fo-2"
    );
  });
});
