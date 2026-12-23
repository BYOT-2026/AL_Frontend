import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SalesOrderFulfillmentPanel } from "@/features/sales-order/components/sales-order-fulfillment-panel";
import type { SalesCart } from "@/features/sales-order/model/sales-cart";
import type { SlipDetail } from "@/features/sales-order/model/sales-fulfillment";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";

const {
  getSalesCart,
  listSalesOrderSlips,
  getSalesSlip,
  listInventory,
  listAllFacilities,
  listSalesOrderReturns,
} = vi.hoisted(() => ({
  getSalesCart: vi.fn(),
  listSalesOrderSlips: vi.fn(),
  getSalesSlip: vi.fn(),
  listInventory: vi.fn(),
  listAllFacilities: vi.fn(),
  listSalesOrderReturns: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
vi.mock("@/features/sales-order/api/get-sales-cart", () => ({ getSalesCart }));
vi.mock("@/features/sales-order/api/sales-fulfillment", () => ({
  listSalesOrderSlips,
  getSalesSlip,
}));
vi.mock("@/features/inventory", () => ({ listInventory }));
vi.mock("@/features/facility/api/list-all-facilities", () => ({
  listAllFacilities,
}));
vi.mock("@/features/sales-order/api/list-sales-order-returns", () => ({
  listSalesOrderReturns,
}));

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
      itemName: "Panel Light",
      skuCode: "P1",
      orderedQty: "100",
      issuedQty: "100",
      unitPrice: "500",
      lineTotal: "50000",
      supplyTypeSnapshot: "goods",
      taxRate: "18",
      uom: "PCS",
    },
  ],
};

const cart: SalesCart = {
  sales_order_id: "so-1",
  sales_order_number: "so-001",
  status: "confirmed",
  summary: {
    sales_order_value: "50000.00",
    issued_value: "50000.00",
    final_order_value: "0.00",
    payment_received: "0.00",
    final_order_outstanding: "0.00",
    fulfilment_progress: "100.00",
    billing_progress: "0.00",
    collection_progress: "0.00",
  },
  lines: [
    {
      id: "line-1",
      line_no: 1,
      item_id: "item-1",
      sku_code: "P1",
      item_name: "Panel Light",
      uom: "PCS",
      supply_type_snapshot: "goods",
      unit_price: "500.00",
      line_total: "50000.00",
      ordered_qty: "100.000",
      available_stock: "0.000",
      available_facilities: [],
      shortage_qty: "0.000",
      issued_qty: "100.000",
      issued_facilities: [],
      pending_qty: "0.000",
      billed_qty: "0.000",
      billed_service_amount: "0.00",
      remaining_service_amount: "0.00",
    },
  ],
};

function slip(
  kind: SlipDetail["kind"],
  allocations: SlipDetail["lines"][0]["allocations"]
): SlipDetail {
  return {
    id: "slip-1",
    sales_order_id: "so-1",
    reference_id: "reference-1",
    slip_number:
      kind === "sample" ? "smp-1" : kind === "regular" ? "reg-1" : "dc-1",
    kind,
    status: "issued",
    issue_date: "2026-12-22",
    expected_return_date: kind === "sample" ? "2026-12-25" : null,
    services_billed: false,
    created_at: "2026-12-22T00:00:00Z",
    remarks: null,
    follow_up_activity_id: null,
    lines: [
      {
        id: "slip-line-1",
        sales_order_line_id: "line-1",
        item_id: "item-1",
        item_name: "Panel Light",
        uom: "PCS",
        line_kind: "goods",
        qty: "100.000",
        returned_qty: "0.000",
        billed_qty: "0.000",
        service_billed: false,
        no_accessories_used: false,
        allocations,
        accessories: [],
      },
    ],
  };
}

function renderPanel() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <SalesOrderFulfillmentPanel
        order={order}
        items={[]}
        lines={() => null}
        hasUnsavedEdits={false}
        mode={null}
        setMode={vi.fn()}
        selectedLines={[]}
        setSelectedLines={vi.fn()}
        selected={[]}
        setSelected={vi.fn()}
      />
    </QueryClientProvider>
  );
}

describe("SalesOrderFulfillmentPanel slip view", () => {
  it.each(["dc", "sample", "regular"] as const)(
    "shows the facility that issued a %s slip",
    async (kind) => {
      getSalesCart.mockResolvedValue(cart);
      listSalesOrderReturns.mockResolvedValue([]);
      listInventory.mockResolvedValue({
        items: [],
        limit: 100,
        offset: 0,
        total: 0,
      });
      listAllFacilities.mockResolvedValue([
        {
          id: "wh-1",
          companyId: "co-1",
          name: "Warehouse 1",
          kind: "warehouse",
          address: null,
          phone: null,
          status: "active",
          createdAt: "2026-12-22T00:00:00Z",
          updatedAt: "2026-12-22T00:00:00Z",
        },
        {
          id: "store-1",
          companyId: "co-1",
          name: "Store 1",
          kind: "store",
          address: null,
          phone: null,
          status: "active",
          createdAt: "2026-12-22T00:00:00Z",
          updatedAt: "2026-12-22T00:00:00Z",
        },
      ]);
      listSalesOrderSlips.mockResolvedValue({
        items: [slip(kind, [])],
        total: 1,
        limit: 20,
        offset: 0,
      });
      getSalesSlip.mockResolvedValue(
        slip(kind, [
          { facility_id: "store-1", facility_name: "Store 1", qty: "100.000" },
        ])
      );

      const user = userEvent.setup();
      renderPanel();
      await user.click(
        await screen.findByRole("button", {
          name: new RegExp(
            kind === "sample" ? "smp-1" : kind === "regular" ? "reg-1" : "dc-1",
            "i"
          ),
        })
      );

      const dialog = await screen.findByRole("dialog");
      const row = within(dialog).getByRole("row", { name: /Panel Light/ });
      const headers = within(dialog).getAllByRole("columnheader");
      const cells = within(row).getAllByRole("cell");
      expect(
        cells[headers.findIndex((header) => header.textContent === "Store 1")]
      ).toHaveTextContent(/^100$/);
      expect(
        cells[
          headers.findIndex((header) => header.textContent === "Warehouse 1")
        ]
      ).toHaveTextContent(/^0$/);
      expect(within(dialog).queryByText("100.000")).not.toBeInTheDocument();
      expect(getSalesSlip).toHaveBeenCalledWith("slip-1");
    }
  );

  it("keeps a fully returned slip in Issued and Unbilled without a billing checkbox", async () => {
    getSalesCart.mockResolvedValue(cart);
    listSalesOrderReturns.mockResolvedValue([]);
    listInventory.mockResolvedValue({
      items: [],
      limit: 100,
      offset: 0,
      total: 0,
    });
    listAllFacilities.mockResolvedValue([]);
    listSalesOrderSlips.mockResolvedValue({
      items: [
        {
          ...slip("dc", []),
          id: "slip-returned",
          slip_number: "dc-2",
          status: "returned",
          lines: [
            {
              ...slip("dc", []).lines[0],
              returned_qty: "100.000",
            },
          ],
        },
      ],
      total: 1,
      limit: 20,
      offset: 0,
    });

    renderPanel();

    await screen.findByRole("button", { name: /dc-2/i });
    const unbilledHeading = screen.getByRole("heading", {
      name: "Issued and Unbilled",
    });
    const billedHeading = screen.getByRole("heading", {
      name: "Issued and Billed",
    });
    const unbilled = unbilledHeading.closest("section");
    const billed = billedHeading.closest("section");
    expect(unbilled).not.toBeNull();
    expect(billed).not.toBeNull();
    expect(
      within(unbilled!).getByRole("button", { name: /dc-2/i })
    ).toBeInTheDocument();
    expect(
      within(unbilled!).queryByRole("checkbox", { name: "Select dc-2" })
    ).not.toBeInTheDocument();
    expect(
      within(billed!).queryByRole("button", { name: /dc-2/i })
    ).not.toBeInTheDocument();
  });
});
