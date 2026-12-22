import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { InventoryItem } from "@/features/inventory";
import { createApiError } from "@/lib/api/errors";
import { SalesOrderFulfillmentDialog } from "@/features/sales-order/components/sales-order-fulfillment-dialog";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("@/lib/api/client", () => ({ createAppApiClient: () => ({ post }) }));

const order: SalesOrderDetail = {
  id: "so-1",
  salesOrderNumber: "so-001",
  referenceId: "reference-1",
  quotationId: null,
  quotationNumber: null,
  orderDate: "2026-12-22",
  status: "confirmed",
  refName: "Customer",
  customerId: "customer-1",
  customerName: "Customer",
  leadId: null,
  leadName: null,
  salesExecutiveId: "user-1",
  salesExecutiveName: "Executive",
  backupExecutiveIds: [],
  backupExecutiveNames: [],
  confirmedAt: null,
  canceledAt: null,
  cancelReason: null,
  mobileNumber: null,
  referredBy: null,
  isPosSale: false,
  isApproveOnce: false,
  isAlwaysApprove: false,
  approvals: [],
  lines: [
    {
      id: "line-1",
      lineNo: 1,
      itemId: "item-1",
      itemName: "Pendant",
      skuCode: "P1",
      orderedQty: "4",
      issuedQty: "0",
      unitPrice: "500",
      lineTotal: "2000",
      supplyTypeSnapshot: "goods",
      taxRate: "18",
      uom: "PCS",
    },
  ],
};

const inventory: InventoryItem[] = [
  {
    itemId: "item-1",
    skuCode: "P1",
    itemName: "Pendant",
    brand: null,
    uom: "PCS",
    status: "active",
    category: null,
    total: "4",
    facilities: [
      {
        facilityId: "warehouse",
        facilityName: "Warehouse",
        facilityKind: "warehouse",
        onHand: "4.000",
      },
    ],
  },
];

describe("Sales Order fulfillment dialog", () => {
  beforeEach(() => {
    post.mockReset();
  });

  it("opens the allocation form with the lines selected in the cart", () => {
    render(
      <SalesOrderFulfillmentDialog
        mode="dc"
        order={order}
        inventory={inventory}
        items={[]}
        slipIds={[]}
        selectedLineIds={["line-1"]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    expect(screen.getByRole("heading", { name: "New DC" })).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Warehouse quantity for Pendant" })
    ).toBeInTheDocument();
    expect(screen.getByText("Avail: 4")).toBeInTheDocument();
    expect(screen.queryByText("Avail: 4.000")).not.toBeInTheDocument();
    expect(screen.queryByText("4.000")).not.toBeInTheDocument();
  });

  it("keeps facility quantities and shows backend refusal", async () => {
    post.mockRejectedValue(
      createApiError({
        category: "conflict",
        code: "STOCK_WOULD_GO_NEGATIVE",
        message: "Insufficient stock.",
        retryable: false,
      })
    );
    const user = userEvent.setup();
    const close = vi.fn();
    render(
      <SalesOrderFulfillmentDialog
        mode="dc"
        order={order}
        inventory={inventory}
        items={[]}
        slipIds={[]}
        onClose={close}
        onSaved={vi.fn()}
      />
    );
    await user.type(
      screen.getByRole("textbox", { name: "Warehouse quantity for Pendant" }),
      "2"
    );
    await user.click(
      screen.getByRole("button", { name: "Confirm & Issue DC" })
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Insufficient stock."
    );
    expect(
      screen.getByRole("textbox", { name: "Warehouse quantity for Pendant" })
    ).toHaveValue("2");
    expect(close).not.toHaveBeenCalled();
    expect(post).toHaveBeenCalledWith(
      "/api/v1/sales-orders/so-1/slips",
      expect.objectContaining({
        kind: "dc",
        lines: [
          {
            sales_order_line_id: "line-1",
            qty: "2",
            allocations: [{ facility_id: "warehouse", qty: "2" }],
            no_accessories_used: false,
          },
        ],
      })
    );
  });

  it("requests a billing preview before creating any final order", async () => {
    post.mockResolvedValue({
      data: {
        total_amount: "1000.00",
        closes_order: false,
        lines: [
          {
            sales_order_line_id: "line-1",
            sales_slip_line_id: "slip-line-1",
            item_id: "item-1",
            item_name: "Pendant",
            uom: "PCS",
            source_kind: "dc",
            source_number: "DC-001",
            qty: "2.000",
            unit_price: "500.00",
            tax_rate: "18.00",
            line_total: "1000.00",
            remaining_service_amount: null,
            service_amount_locked: false,
          },
        ],
      },
    });
    render(
      <SalesOrderFulfillmentDialog
        mode="review"
        order={order}
        inventory={inventory}
        items={[]}
        slipIds={["slip-1"]}
        slipNumbers={["dc-001"]}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />
    );
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Create Draft Final Order" })
      ).toBeEnabled()
    );
    expect(
      screen.queryByRole("button", { name: "Review Billing" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(
        "One Draft Final Order will be created for the lines below.",
        {
          exact: false,
        }
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText("Selected slips: DC-001.", { exact: false })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "To bill" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Unit rate" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: "Amount (incl. GST)" })
    ).toBeInTheDocument();
    expect(screen.getByText("2 PCS")).toBeInTheDocument();
    expect(screen.queryByText("2.000")).not.toBeInTheDocument();
    expect(screen.getByText("Total (incl. GST)")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith(
      "/api/v1/sales-orders/so-1/final-orders/preview",
      expect.objectContaining({
        billing_scope: "slip",
        slip_ids: ["slip-1"],
        direct_lines: [],
      })
    );
  });
});
