import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SalesCart } from "@/features/sales-order/model/sales-cart";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import {
  DashboardChromeProvider,
  useDashboardChromeState,
} from "@/features/dashboard/providers/dashboard-chrome-provider";

const {
  getSalesOrderById,
  getSalesCart,
  confirmSalesOrder,
  listSalesOrderReturns,
  listSalesOrderSlips,
  listInventory,
  listAllFacilities,
  listAllItems,
  listCustomers,
  listUsers,
  getReferenceQuickLinks,
  nav,
  confirmed,
} = vi.hoisted(() => ({
  getSalesOrderById: vi.fn(),
  getSalesCart: vi.fn(),
  confirmSalesOrder: vi.fn(),
  listSalesOrderReturns: vi.fn(),
  listSalesOrderSlips: vi.fn(),
  listInventory: vi.fn(),
  listAllFacilities: vi.fn(),
  listAllItems: vi.fn(),
  listCustomers: vi.fn(),
  listUsers: vi.fn(),
  getReferenceQuickLinks: vi.fn(),
  confirmed: { value: false },
  nav: {
    search: "tab=sales-cart",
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
vi.mock("@/features/sales-order/api/mutate-sales-order", () => ({
  confirmSalesOrder,
  cancelSalesOrder: vi.fn(),
  patchSalesOrder: vi.fn(),
}));
vi.mock("@/features/sales-order/api/list-sales-order-returns", () => ({
  listSalesOrderReturns,
}));
vi.mock("@/features/sales-order/api/sales-fulfillment", () => ({
  listSalesOrderSlips,
  getSalesSlip: vi.fn(),
}));
vi.mock("@/features/inventory", () => ({ listInventory }));
vi.mock("@/features/facility/api/list-all-facilities", () => ({
  listAllFacilities,
}));
vi.mock("@/features/item/api/list-all-items", () => ({ listAllItems }));
vi.mock("@/features/customer/api/list-customers", () => ({ listCustomers }));
vi.mock("@/features/users/api/list-users", () => ({ listUsers }));
vi.mock("@/features/sales-cycle/api/get-reference-quick-links", () => ({
  getReferenceQuickLinks,
}));

import { SalesOrderDetailPageClient } from "@/features/sales-order/components/sales-order-detail-page-client";

const draft: SalesOrderDetail = {
  id: "so-1",
  salesOrderNumber: "SO-0001",
  referenceId: "reference-1",
  quotationId: null,
  quotationNumber: null,
  orderDate: "2026-12-22",
  status: "draft",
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
  mobileNumber: "9876543210",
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
      issuedQty: "0",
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
  status: "draft",
  summary: {
    sales_order_value: "5000.00",
    issued_value: "0.00",
    final_order_value: "0.00",
    payment_received: "0.00",
    final_order_outstanding: "0.00",
    fulfilment_progress: "0.00",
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
      available_stock: "10.000",
      available_facilities: [],
      shortage_qty: "0.000",
      issued_qty: "0.000",
      issued_facilities: [],
      pending_qty: "10.000",
      billed_qty: "0.000",
      billed_service_amount: "0.00",
      remaining_service_amount: "0.00",
    },
  ],
};

function ChromeActions() {
  const chrome = useDashboardChromeState();
  return <>{chrome.actions}</>;
}

afterEach(() => {
  cleanup();
  confirmed.value = false;
  nav.search = "tab=sales-cart";
  nav.listeners.clear();
  vi.clearAllMocks();
});

describe("Confirm SO on an existing draft", () => {
  it("stays on Sales Cart after confirm", async () => {
    const user = userEvent.setup();
    getSalesOrderById.mockImplementation(async () =>
      confirmed.value
        ? { ...draft, status: "confirmed", confirmedAt: "2026-12-23T00:00:00Z" }
        : draft
    );
    getSalesCart.mockResolvedValue(cart);
    confirmSalesOrder.mockImplementation(async () => {
      confirmed.value = true;
      return { ...draft, status: "confirmed" };
    });
    listSalesOrderReturns.mockResolvedValue([]);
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
    listAllFacilities.mockResolvedValue([]);
    listAllItems.mockResolvedValue([]);
    listCustomers.mockResolvedValue({
      items: [],
      total: 0,
      limit: 100,
      offset: 0,
    });
    listUsers.mockResolvedValue({
      items: [],
      total: 0,
      limit: 100,
      offset: 0,
    });
    getReferenceQuickLinks.mockResolvedValue([]);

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

    expect(
      await screen.findByRole("tab", { name: "Sales Cart", selected: true })
    ).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Confirm SO" }));
    await user.click(await screen.findByRole("button", { name: "Confirm" }));

    await waitFor(() => {
      expect(confirmSalesOrder).toHaveBeenCalledWith("so-1");
    });
    expect(
      screen.getByRole("tab", { name: "Sales Cart", selected: true })
    ).toBeVisible();
    expect(nav.search).toBe("tab=sales-cart");
  });
});
