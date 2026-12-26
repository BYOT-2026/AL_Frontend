import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SalesOrderReturnPanel } from "./sales-order-return-panel";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import { createApiError } from "@/lib/api/errors";

const {
  recordSalesReturn,
  listSalesOrderSlips,
  listSalesOrderFinalOrders,
  getFinalOrder,
  updateActivity,
} = vi.hoisted(() => ({
  recordSalesReturn: vi.fn(),
  listSalesOrderSlips: vi.fn(),
  listSalesOrderFinalOrders: vi.fn(),
  getFinalOrder: vi.fn(),
  updateActivity: vi.fn(),
}));

vi.mock("@/features/sales-order/api/record-sales-order-action", () => ({
  recordSalesReturn,
}));
vi.mock("@/features/sales-order/api/sales-fulfillment", () => ({
  listSalesOrderSlips,
  listSalesOrderFinalOrders,
  getFinalOrder,
}));
vi.mock("@/features/activity", () => ({
  updateActivity,
}));

function mockSubmittedBilledQty(qty: string, returnedQty = "0") {
  listSalesOrderFinalOrders.mockResolvedValue({
    items: [{ id: "fo-1", status: "submitted" }],
    total: 1,
    limit: 100,
    offset: 0,
  });
  getFinalOrder.mockResolvedValue({
    id: "fo-1",
    status: "submitted",
    lines: [
      {
        item_id: "item-1",
        source_kind: "goods",
        qty,
        returned_qty: returnedQty,
      },
    ],
  });
}

const order = {
  id: "so-1",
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
} as SalesOrderDetail;

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("sales order return panel", () => {
  it("records a return against the selected facility", async () => {
    const user = userEvent.setup();
    listSalesOrderSlips.mockResolvedValue({
      items: [],
      total: 0,
      limit: 50,
      offset: 0,
    });
    recordSalesReturn.mockResolvedValue({
      success: true,
      data: { status: "approved" },
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderReturnPanel
          order={order}
          directory={{
            status: "ready",
            locations: [
              { id: "store", name: "Store 1" },
              { id: "warehouse", name: "Warehouse 1" },
            ],
          }}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    expect(
      screen.getByRole("heading", { name: "Record Return" })
    ).toBeVisible();
    expect(
      screen.getByRole("combobox", { name: "Return type" })
    ).toHaveTextContent("Material Return");
    expect(screen.getByRole("combobox", { name: "Item" })).toHaveTextContent(
      "Panel Light"
    );
    expect(
      screen.getByRole("combobox", { name: "Facility" })
    ).toHaveTextContent("Store 1");
    expect(screen.queryByText("item-1")).toBeNull();
    expect(
      screen.queryByRole("textbox", { name: "Quantity for Store 1" })
    ).toBeNull();
    await waitFor(() => {
      expect(listSalesOrderSlips).toHaveBeenCalled();
    });
    await user.click(screen.getByRole("combobox", { name: "Facility" }));
    await user.click(
      await screen.findByRole("option", { name: "Warehouse 1" })
    );
    await user.type(screen.getByRole("textbox", { name: "Quantity" }), "2");
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(recordSalesReturn).toHaveBeenCalledWith(
      "so-1",
      expect.objectContaining({
        kind: "material_return",
        lines: [{ item_id: "item-1", facility_id: "warehouse", qty: "2" }],
      })
    );
  });

  it("requests approval for a sales return", async () => {
    const user = userEvent.setup();
    listSalesOrderSlips.mockResolvedValue({
      items: [],
      total: 0,
      limit: 50,
      offset: 0,
    });
    mockSubmittedBilledQty("1");
    recordSalesReturn.mockResolvedValue({
      success: true,
      data: { status: "pending_approval" },
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderReturnPanel
          order={order}
          directory={{
            status: "ready",
            locations: [{ id: "store", name: "Store 1" }],
          }}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    await user.click(screen.getByRole("combobox", { name: "Return type" }));
    await user.click(
      await screen.findByRole("option", { name: "Sales Return" })
    );
    expect(screen.getByRole("button", { name: "Request" })).toBeVisible();
    await user.type(screen.getByRole("textbox", { name: "Quantity" }), "1");
    await user.click(screen.getByRole("button", { name: "Request" }));
    const review = await screen.findByRole("dialog", {
      name: "Review sales return",
    });
    expect(review).toHaveTextContent("Panel Light");
    expect(review).toHaveTextContent("Store 1");
    expect(review).toHaveTextContent("1");
    expect(recordSalesReturn).not.toHaveBeenCalled();
    await user.click(within(review).getByRole("button", { name: "Request" }));
    expect(recordSalesReturn).toHaveBeenCalledWith(
      "so-1",
      expect.objectContaining({
        kind: "sales_return",
      })
    );
  });

  it("submits an eligible sales return directly for a user who can bypass approval", async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn().mockResolvedValue(undefined);
    listSalesOrderSlips.mockResolvedValue({
      items: [],
      total: 0,
      limit: 50,
      offset: 0,
    });
    mockSubmittedBilledQty("1");
    recordSalesReturn.mockResolvedValue({
      success: true,
      data: { status: "approved" },
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <SalesOrderReturnPanel
          order={order}
          bypassApproval
          directory={{
            status: "ready",
            locations: [{ id: "store", name: "Store 1" }],
          }}
          onClose={vi.fn()}
          onSaved={onSaved}
        />
      </QueryClientProvider>
    );
    await user.click(screen.getByRole("combobox", { name: "Return type" }));
    await user.click(
      await screen.findByRole("option", { name: "Sales Return" })
    );
    await user.type(screen.getByRole("textbox", { name: "Quantity" }), "1");
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(
      screen.queryByRole("dialog", { name: "Review sales return" })
    ).not.toBeInTheDocument();
    await waitFor(() =>
      expect(onSaved).toHaveBeenCalledWith("Sales return recorded.")
    );
  });

  it("shows the billed-quantity refusal before the review opens", async () => {
    const user = userEvent.setup();
    listSalesOrderSlips.mockResolvedValue({
      items: [],
      total: 0,
      limit: 50,
      offset: 0,
    });
    listSalesOrderFinalOrders.mockResolvedValue({
      items: [],
      total: 0,
      limit: 100,
      offset: 0,
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderReturnPanel
          order={order}
          directory={{
            status: "ready",
            locations: [{ id: "store", name: "Store 1" }],
          }}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    await user.click(screen.getByRole("combobox", { name: "Return type" }));
    await user.click(
      await screen.findByRole("option", { name: "Sales Return" })
    );
    await user.type(screen.getByRole("textbox", { name: "Quantity" }), "50");
    await user.click(screen.getByRole("button", { name: "Request" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Cannot return 50 Panel Light. Only 0 units from submitted Final Orders are eligible for return. Draft Final Orders count as billed in the Quantity ledger and must be submitted before you can request a Sales Return."
    );
    expect(
      screen.queryByRole("dialog", { name: "Review sales return" })
    ).toBeNull();
    expect(recordSalesReturn).not.toHaveBeenCalled();
  });

  it("posts every return line in one request", async () => {
    const user = userEvent.setup();
    listSalesOrderSlips.mockResolvedValue({
      items: [],
      total: 0,
      limit: 50,
      offset: 0,
    });
    recordSalesReturn.mockResolvedValue({
      success: true,
      data: { status: "approved" },
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderReturnPanel
          order={order}
          directory={{
            status: "ready",
            locations: [
              { id: "store", name: "Store 1" },
              { id: "warehouse", name: "Warehouse 1" },
            ],
          }}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    await user.type(screen.getByRole("textbox", { name: "Quantity" }), "2");
    await user.click(screen.getByRole("button", { name: "Add line" }));
    await user.click(
      screen.getByRole("combobox", { name: "Facility for line 2" })
    );
    await user.click(
      await screen.findByRole("option", { name: "Warehouse 1" })
    );
    await user.type(
      screen.getByRole("textbox", { name: "Quantity for line 2" }),
      "3"
    );
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(recordSalesReturn).toHaveBeenCalledWith(
      "so-1",
      expect.objectContaining({
        kind: "material_return",
        lines: [
          { item_id: "item-1", facility_id: "store", qty: "2" },
          { item_id: "item-1", facility_id: "warehouse", qty: "3" },
        ],
      })
    );
  });

  it("refuses the same item and facility on two return rows", async () => {
    const user = userEvent.setup();
    listSalesOrderSlips.mockResolvedValue({
      items: [],
      total: 0,
      limit: 50,
      offset: 0,
    });
    recordSalesReturn.mockResolvedValue({
      success: true,
      data: { status: "approved" },
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderReturnPanel
          order={order}
          directory={{
            status: "ready",
            locations: [{ id: "store", name: "Store 1" }],
          }}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    await user.type(screen.getByRole("textbox", { name: "Quantity" }), "2");
    expect(screen.getByRole("button", { name: "Add line" })).toBeDisabled();
    await user.click(screen.getByRole("combobox", { name: "Facility" }));
    expect(
      screen.queryByRole("option", { name: "Warehouse 1" })
    ).not.toBeInTheDocument();
    expect(recordSalesReturn).not.toHaveBeenCalled();
  });

  it("hides a facility already used for the same item on another row", async () => {
    const user = userEvent.setup();
    listSalesOrderSlips.mockResolvedValue({
      items: [],
      total: 0,
      limit: 50,
      offset: 0,
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderReturnPanel
          order={order}
          directory={{
            status: "ready",
            locations: [
              { id: "store", name: "Store 1" },
              { id: "warehouse", name: "Warehouse 1" },
            ],
          }}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    await user.click(screen.getByRole("button", { name: "Add line" }));
    expect(
      screen.getByRole("combobox", { name: "Facility for line 2" })
    ).toHaveTextContent("Warehouse 1");
    await user.click(
      screen.getByRole("combobox", { name: "Facility for line 2" })
    );
    expect(
      screen.queryByRole("option", { name: "Store 1" })
    ).not.toBeInTheDocument();
    expect(
      await screen.findByRole("option", { name: "Warehouse 1" })
    ).toBeVisible();
  });

  it("keeps every return line when the backend refuses", async () => {
    const user = userEvent.setup();
    listSalesOrderSlips.mockResolvedValue({
      items: [],
      total: 0,
      limit: 50,
      offset: 0,
    });
    recordSalesReturn.mockRejectedValue(
      createApiError({
        category: "conflict",
        status: 409,
        code: "INVALID_STATE",
        message: "The return quantity exceeds the eligible stock.",
        details: [{ item_id: "item-1", unallocated_qty: "6.000" }],
      })
    );
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderReturnPanel
          order={order}
          directory={{
            status: "ready",
            locations: [
              { id: "store", name: "Store 1" },
              { id: "warehouse", name: "Warehouse 1" },
            ],
          }}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    await user.type(screen.getByRole("textbox", { name: "Quantity" }), "2");
    await user.click(screen.getByRole("button", { name: "Add line" }));
    await user.click(
      screen.getByRole("combobox", { name: "Facility for line 2" })
    );
    await user.click(
      await screen.findByRole("option", { name: "Warehouse 1" })
    );
    await user.type(
      screen.getByRole("textbox", { name: "Quantity for line 2" }),
      "4"
    );
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Cannot return Panel Light; 6 could not be allocated from eligible stock."
    );
    expect(screen.getByRole("textbox", { name: "Quantity" })).toHaveValue("2");
    expect(
      screen.getByRole("textbox", { name: "Quantity for line 2" })
    ).toHaveValue("4");
  });

  it("closes the sample return follow-up after a full sample return", async () => {
    const user = userEvent.setup();
    const sampleSlip = {
      id: "slip-sample",
      sales_order_id: "so-1",
      reference_id: "reference-1",
      slip_number: "smp-1",
      kind: "sample" as const,
      status: "issued" as const,
      issue_date: "2026-12-22",
      expected_return_date: "2026-12-25",
      services_billed: false,
      created_at: "2026-12-22T00:00:00Z",
      remarks: null,
      follow_up_activity_id: "fu-1",
      lines: [
        {
          id: "slip-line-1",
          sales_order_line_id: "line-1",
          item_id: "item-1",
          item_name: "Panel Light",
          uom: "PCS",
          line_kind: "goods" as const,
          qty: "2.000",
          returned_qty: "0.000",
          billed_qty: "0.000",
          service_billed: false,
          no_accessories_used: false,
          allocations: [
            {
              facility_id: "store",
              facility_name: "Store 1",
              qty: "2.000",
            },
          ],
          accessories: [],
        },
      ],
    };
    listSalesOrderSlips.mockImplementation(async () => ({
      items: [
        recordSalesReturn.mock.calls.length > 0
          ? {
              ...sampleSlip,
              status: "returned",
              lines: [{ ...sampleSlip.lines[0], returned_qty: "2.000" }],
            }
          : sampleSlip,
      ],
      total: 1,
      limit: 20,
      offset: 0,
    }));
    recordSalesReturn.mockResolvedValue({
      success: true,
      data: { status: "approved" },
    });
    updateActivity.mockResolvedValue({ id: "fu-1", status: "success" });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderReturnPanel
          order={{
            ...order,
            lines: [{ ...order.lines[0], orderedQty: "2", issuedQty: "2" }],
          }}
          directory={{
            status: "ready",
            locations: [{ id: "store", name: "Store 1" }],
          }}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    await waitFor(() => {
      expect(listSalesOrderSlips).toHaveBeenCalled();
    });
    await user.type(screen.getByRole("textbox", { name: "Quantity" }), "2");
    await user.click(screen.getByRole("button", { name: "Record" }));
    await waitFor(() => {
      expect(updateActivity).toHaveBeenCalledWith("fu-1", {
        status: "success",
      });
    });
  });

  it("keeps the sample return follow-up open after a partial sample return", async () => {
    const user = userEvent.setup();
    const sampleSlip = {
      id: "slip-sample",
      sales_order_id: "so-1",
      reference_id: "reference-1",
      slip_number: "smp-1",
      kind: "sample" as const,
      status: "issued" as const,
      issue_date: "2026-12-22",
      expected_return_date: "2026-12-25",
      services_billed: false,
      created_at: "2026-12-22T00:00:00Z",
      remarks: null,
      follow_up_activity_id: "fu-1",
      lines: [
        {
          id: "slip-line-1",
          sales_order_line_id: "line-1",
          item_id: "item-1",
          item_name: "Panel Light",
          uom: "PCS",
          line_kind: "goods" as const,
          qty: "2.000",
          returned_qty: "0.000",
          billed_qty: "0.000",
          service_billed: false,
          no_accessories_used: false,
          allocations: [
            {
              facility_id: "store",
              facility_name: "Store 1",
              qty: "2.000",
            },
          ],
          accessories: [],
        },
      ],
    };
    listSalesOrderSlips.mockImplementation(async () => ({
      items: [
        recordSalesReturn.mock.calls.length > 0
          ? {
              ...sampleSlip,
              status: "partially_returned",
              lines: [{ ...sampleSlip.lines[0], returned_qty: "1.000" }],
            }
          : sampleSlip,
      ],
      total: 1,
      limit: 20,
      offset: 0,
    }));
    recordSalesReturn.mockResolvedValue({
      success: true,
      data: { status: "approved" },
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderReturnPanel
          order={{
            ...order,
            lines: [{ ...order.lines[0], orderedQty: "2", issuedQty: "2" }],
          }}
          directory={{
            status: "ready",
            locations: [{ id: "store", name: "Store 1" }],
          }}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    await waitFor(() => {
      expect(listSalesOrderSlips).toHaveBeenCalled();
    });
    await user.type(screen.getByRole("textbox", { name: "Quantity" }), "1");
    await user.click(screen.getByRole("button", { name: "Record" }));
    await waitFor(() => {
      expect(recordSalesReturn).toHaveBeenCalled();
    });
    expect(updateActivity).not.toHaveBeenCalled();
  });
});
