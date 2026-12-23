import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SalesCart } from "@/features/sales-order/model/sales-cart";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import type { SalesOrderReturn } from "@/features/sales-order/model/sales-order-returns";
import {
  DashboardChromeProvider,
  useDashboardChromeState,
} from "@/features/dashboard/providers/dashboard-chrome-provider";

const {
  getSalesOrderById,
  getSalesCart,
  listSalesOrderReturns,
  listSalesOrderSlips,
  listInventory,
  listAllFacilities,
  listAllItems,
  listCustomers,
  listQuantityLedger,
  listBillingLedger,
  listExpenseLedger,
  getReferenceQuickLinks,
  recordSalesReturn,
  nav,
  posted,
} = vi.hoisted(() => ({
  getSalesOrderById: vi.fn(),
  getSalesCart: vi.fn(),
  listSalesOrderReturns: vi.fn(),
  listSalesOrderSlips: vi.fn(),
  listInventory: vi.fn(),
  listAllFacilities: vi.fn(),
  listAllItems: vi.fn(),
  listCustomers: vi.fn(),
  listQuantityLedger: vi.fn(),
  listBillingLedger: vi.fn(),
  listExpenseLedger: vi.fn(),
  getReferenceQuickLinks: vi.fn(),
  recordSalesReturn: vi.fn(),
  posted: { value: false },
  nav: {
    search: "tab=ledgers",
    listeners: new Set<() => void>(),
    setSearch(next: string) {
      this.search = next;
      this.listeners.forEach((listener) => listener());
    },
  },
}));

vi.mock("next/navigation", async () => {
  const React = await import("react");
  return {
    usePathname: () => "/selling-sales-orders/so-1",
    useRouter: () => ({
      push: vi.fn(),
      replace: (url: string) => {
        const query = url.includes("?") ? url.slice(url.indexOf("?") + 1) : "";
        nav.setSearch(query);
      },
    }),
    useSearchParams: () => {
      const [search, setSearch] = React.useState(nav.search);
      React.useEffect(() => {
        const listener = () => setSearch(nav.search);
        nav.listeners.add(listener);
        return () => {
          nav.listeners.delete(listener);
        };
      }, []);
      return new URLSearchParams(search);
    },
  };
});

vi.mock("@/features/auth/providers/auth-provider", () => ({
  useAuth: () => ({
    user: { id: "user-1" },
    isBootstrapping: false,
    hasPermission: () => true,
    reloadUser: vi.fn(),
  }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@/features/sales-order/api/get-sales-order", () => ({
  getSalesOrderById,
}));
vi.mock("@/features/sales-order/api/get-sales-cart", () => ({ getSalesCart }));
vi.mock("@/features/sales-order/api/list-sales-order-returns", () => ({
  listSalesOrderReturns,
}));
vi.mock("@/features/sales-order/api/sales-fulfillment", () => ({
  listSalesOrderSlips,
  getSalesSlip: vi.fn(),
  listSalesOrderFinalOrders: vi.fn(),
  getFinalOrder: vi.fn(),
}));
vi.mock("@/features/inventory", () => ({ listInventory }));
vi.mock("@/features/facility/api/list-all-facilities", () => ({
  listAllFacilities,
}));
vi.mock("@/features/item/api/list-all-items", () => ({ listAllItems }));
vi.mock("@/features/customer/api/list-customers", () => ({ listCustomers }));
vi.mock("@/features/sales-order/api/list-sales-order-ledgers", () => ({
  listQuantityLedger,
  listBillingLedger,
  listExpenseLedger,
}));
vi.mock("@/features/sales-cycle/api/get-reference-quick-links", () => ({
  getReferenceQuickLinks,
}));
vi.mock("@/features/sales-order/api/record-sales-order-action", () => ({
  recordSalesReturn,
}));

import { SalesOrderDetailPageClient } from "@/features/sales-order/components/sales-order-detail-page-client";

const order: SalesOrderDetail = {
  id: "so-1",
  salesOrderNumber: "SO-0001",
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
  confirmedAt: "2026-12-22T00:00:00Z",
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
      orderedQty: "10",
      issuedQty: "5",
      unitPrice: "500",
      lineTotal: "5000",
      supplyTypeSnapshot: "goods",
      taxRate: "18",
      uom: "PCS",
    },
  ],
};

const cart: SalesCart = {
  sales_order_id: "so-1",
  sales_order_number: "SO-0001",
  status: "confirmed",
  summary: {
    sales_order_value: "5000.00",
    issued_value: "2500.00",
    final_order_value: "0.00",
    payment_received: "0.00",
    final_order_outstanding: "0.00",
    fulfilment_progress: "50.00",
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
      line_total: "5000.00",
      ordered_qty: "10.000",
      available_stock: "5.000",
      available_facilities: [
        {
          facility_id: "warehouse",
          facility_name: "Warehouse",
          qty: "5.000",
        },
      ],
      shortage_qty: "0.000",
      issued_qty: "5.000",
      issued_facilities: [
        {
          facility_id: "warehouse",
          facility_name: "Warehouse",
          qty: "5.000",
        },
      ],
      pending_qty: "5.000",
      billed_qty: "0.000",
      billed_service_amount: "0.00",
      remaining_service_amount: "0.00",
    },
  ],
};

const approvedReturn: SalesOrderReturn = {
  id: "ret-1",
  sales_order_id: "so-1",
  reference_id: "reference-1",
  final_order_id: null,
  return_number: "MR-0001",
  kind: "material_return",
  status: "approved",
  return_date: "2026-12-23",
  remarks: null,
  created_at: "2026-12-23T00:00:00Z",
  decided_at: "2026-12-23T00:00:00Z",
  decided_by: "user-1",
  decision_reason: null,
  approval_id: null,
  lines: [
    {
      id: "ret-line-1",
      item_id: "item-1",
      item_name: "Panel Light",
      uom: "PCS",
      facility_id: "warehouse",
      facility_name: "Warehouse",
      qty: "1.000",
      source_type: "dc_line",
      source_id: "slip-line-1",
      source_document_number: "DC-0001",
    },
  ],
};

function ChromeActions() {
  const chrome = useDashboardChromeState();
  return <>{chrome.actions}</>;
}

function quantityLedger(net: string) {
  return {
    total: 1,
    limit: 20,
    offset: 0,
    items: [
      {
        document_id: "slip-1",
        document_number: "DC-0001",
        event_date: "2026-12-22",
        created_at: "2026-12-22T00:00:00Z",
        entry_type: "dc" as const,
        item_id: "item-1",
        item_name: "Panel Light",
        uom: "PCS",
        issued: "5.000",
        returned: net === "4" ? "1.000" : "0.000",
        billed: "0.000",
        net,
        unbilled: net,
        facilities: [
          {
            facility_id: "warehouse",
            facility_name: "Warehouse",
            issued: "5.000",
            returned: net === "4" ? "1.000" : "0.000",
          },
        ],
      },
    ],
  };
}

afterEach(() => {
  cleanup();
  posted.value = false;
  nav.search = "tab=ledgers";
  nav.listeners.clear();
  vi.clearAllMocks();
});

describe("Sales Cart net issued after a material return", () => {
  it("shows the updated net issued quantity after switching back from Ledgers", async () => {
    const user = userEvent.setup();
    getSalesOrderById.mockResolvedValue(order);
    getSalesCart.mockResolvedValue(cart);
    listSalesOrderReturns.mockImplementation(async () =>
      posted.value ? [approvedReturn] : []
    );
    listSalesOrderSlips.mockResolvedValue({
      items: [],
      total: 0,
      limit: 20,
      offset: 0,
    });
    listInventory.mockResolvedValue({
      items: [],
      limit: 100,
      offset: 0,
      total: 0,
    });
    listAllFacilities.mockResolvedValue([
      {
        id: "warehouse",
        companyId: "co-1",
        name: "Warehouse",
        kind: "warehouse",
        address: null,
        phone: null,
        status: "active",
        createdAt: "2026-12-22T00:00:00Z",
        updatedAt: "2026-12-22T00:00:00Z",
      },
    ]);
    listAllItems.mockResolvedValue([]);
    listCustomers.mockResolvedValue({
      items: [],
      total: 0,
      limit: 100,
      offset: 0,
    });
    listQuantityLedger.mockImplementation(async () =>
      quantityLedger(posted.value ? "4.000" : "5.000")
    );
    listBillingLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      net_balance: "0.00",
      items: [],
    });
    listExpenseLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      items: [],
    });
    getReferenceQuickLinks.mockResolvedValue([]);
    recordSalesReturn.mockImplementation(async () => {
      posted.value = true;
      return { success: true, data: { status: "approved" } };
    });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <DashboardChromeProvider>
          <ChromeActions />
          <SalesOrderDetailPageClient salesOrderId="so-1" />
        </DashboardChromeProvider>
      </QueryClientProvider>
    );

    expect(await screen.findByText("DC-0001")).toBeVisible();
    expect(
      screen.getByRole("button", {
        name: "Issued: 5.000. View facility breakdown",
      })
    ).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Actions" }));
    await user.click(
      await screen.findByRole("menuitem", { name: "Record Return" })
    );
    expect(
      await screen.findByRole("heading", { name: "Record Return" })
    ).toBeVisible();
    await user.type(screen.getByRole("textbox", { name: "Quantity" }), "1");
    await user.click(screen.getByRole("button", { name: "Record" }));

    await waitFor(() => {
      expect(
        screen.getByRole("button", {
          name: "Issued: 5.000. View facility breakdown",
        })
      ).toBeVisible();
      expect(screen.getAllByText("4").length).toBeGreaterThan(0);
    });

    await user.click(screen.getByRole("tab", { name: "Sales Cart" }));

    expect(
      await screen.findByRole("button", {
        name: "Net Issued: 4. View facility breakdown",
      })
    ).toBeVisible();
  });
});
