import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SalesOrdersScreen } from "@/features/sales-order/components/sales-orders-screen";
import type { SalesOrderListItem } from "@/features/sales-order/model/sales-order.types";

afterEach(() => {
  cleanup();
});

function order(
  overrides: Pick<SalesOrderListItem, "id" | "salesOrderNumber" | "status">
): SalesOrderListItem {
  return {
    orderDate: "2026-12-21",
    refName: "211224AC001",
    customerId: "cust-1",
    customerName: "Acme Corp",
    leadName: null,
    quotationId: null,
    quotationNumber: null,
    mobileNumber: "9876543210",
    salesExecutiveId: "user-1",
    salesExecutiveName: "Alex Rep",
    backupExecutiveIds: [],
    backupExecutiveNames: [],
    ...overrides,
  };
}

describe("SalesOrdersScreen row actions", () => {
  it("labels draft as Edit, confirmed as Open, and submitted as View", () => {
    render(
      <SalesOrdersScreen
        items={[
          order({
            id: "so-draft",
            salesOrderNumber: "SO-0001",
            status: "draft",
          }),
          order({
            id: "so-confirmed",
            salesOrderNumber: "SO-0002",
            status: "confirmed",
          }),
          order({
            id: "so-submitted",
            salesOrderNumber: "SO-0003",
            status: "submitted",
          }),
        ]}
        total={3}
      />
    );

    const draftRow = screen.getByRole("row", { name: /SO-0001/ });
    const confirmedRow = screen.getByRole("row", { name: /SO-0002/ });
    const submittedRow = screen.getByRole("row", { name: /SO-0003/ });

    expect(
      within(draftRow).getByRole("link", { name: "Edit" })
    ).toHaveAttribute("href", "/selling-sales-orders/so-draft");
    expect(
      within(confirmedRow).getByRole("link", { name: "Open" })
    ).toHaveAttribute("href", "/selling-sales-orders/so-confirmed");
    expect(
      within(submittedRow).getByRole("link", { name: "View" })
    ).toHaveAttribute("href", "/selling-sales-orders/so-submitted");
  });
});
