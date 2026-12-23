import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  DashboardChromeProvider,
  useDashboardChromeState,
} from "@/features/dashboard/providers/dashboard-chrome-provider";

const CUSTOMER_ID = "11111111-1111-4111-8111-111111111111";
const USER_ID = "22222222-2222-4222-8222-222222222222";
const ORDER_ID = "33333333-3333-4333-8333-333333333333";

const {
  createSalesOrder,
  confirmSalesOrder,
  listCustomers,
  listUsers,
  listAllItems,
  listInventory,
  listAllFacilities,
  nav,
} = vi.hoisted(() => ({
  createSalesOrder: vi.fn(),
  confirmSalesOrder: vi.fn(),
  listCustomers: vi.fn(),
  listUsers: vi.fn(),
  listAllItems: vi.fn(),
  listInventory: vi.fn(),
  listAllFacilities: vi.fn(),
  nav: {
    search: "tab=sales-cart",
    pushed: [] as string[],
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
    usePathname: () => "/selling-sales-orders/new",
    useRouter: () => ({
      push: (url: string) => {
        nav.pushed.push(url);
      },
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
    user: { id: USER_ID },
    isBootstrapping: false,
    hasPermission: () => true,
    reloadUser: vi.fn(),
  }),
}));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("@/features/sales-order/api/mutate-sales-order", () => ({
  createSalesOrder,
  confirmSalesOrder,
}));
vi.mock("@/features/customer/api/list-customers", () => ({ listCustomers }));
vi.mock("@/features/users/api/list-users", () => ({ listUsers }));
vi.mock("@/features/item/api/list-all-items", () => ({ listAllItems }));
vi.mock("@/features/inventory", () => ({ listInventory }));
vi.mock("@/features/facility/api/list-all-facilities", () => ({
  listAllFacilities,
}));

import { SalesOrderCreatePageClient } from "@/features/sales-order/components/sales-order-create-page-client";

function ChromeActions() {
  const chrome = useDashboardChromeState();
  return <>{chrome.actions}</>;
}

afterEach(() => {
  cleanup();
  nav.search = "tab=sales-cart";
  nav.pushed = [];
  nav.listeners.clear();
  vi.clearAllMocks();
});

describe("Confirm SO on a new sales order", () => {
  it("stays on Sales Cart after confirm", async () => {
    const user = userEvent.setup();
    listCustomers.mockResolvedValue({
      items: [
        {
          id: CUSTOMER_ID,
          companyId: "co-1",
          leadId: null,
          name: "Acme Corp",
          phone: "9876543210",
          email: null,
          address: null,
          gstin: null,
          state: null,
          pincode: null,
          country: null,
          gstType: null,
          pan: null,
          status: "active",
          createdAt: "2026-12-22T00:00:00Z",
          updatedAt: "2026-12-22T00:00:00Z",
        },
      ],
      total: 1,
      limit: 100,
      offset: 0,
    });
    listUsers.mockResolvedValue({
      items: [
        {
          id: USER_ID,
          companyId: "co-1",
          login: "alex",
          name: "Alex Rep",
          phone: null,
          profileUrl: null,
          role: "sales",
          status: "active",
          createdAt: "2026-12-22T00:00:00Z",
          updatedAt: "2026-12-22T00:00:00Z",
        },
      ],
      total: 1,
      limit: 100,
      offset: 0,
    });
    listAllItems.mockResolvedValue([
      {
        id: "item-1",
        companyId: "co-1",
        tempItemId: null,
        skuCode: "P1",
        skuName: "Panel Light",
        description: null,
        imageUrl: null,
        category: null,
        brand: null,
        uom: "PCS",
        hsn: null,
        gstRate: "18",
        itemType: "goods",
        dlp: "500.00",
        status: "active",
        gstApplicability: null,
        taxabilityType: null,
        typeOfSupply: "goods",
        isStockItem: true,
        createdAt: "2026-12-22T00:00:00Z",
        updatedAt: "2026-12-22T00:00:00Z",
      },
    ]);
    listInventory.mockResolvedValue({
      items: [],
      total: 0,
      limit: 100,
      offset: 0,
    });
    listAllFacilities.mockResolvedValue([]);
    createSalesOrder.mockResolvedValue({ id: ORDER_ID });
    confirmSalesOrder.mockResolvedValue({ id: ORDER_ID, status: "confirmed" });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <DashboardChromeProvider>
          <ChromeActions />
          <SalesOrderCreatePageClient />
        </DashboardChromeProvider>
      </QueryClientProvider>
    );

    await user.click(screen.getByRole("tab", { name: "Details" }));
    await user.click(
      await screen.findByRole("combobox", { name: "Select customer only" })
    );
    await user.click(await screen.findByRole("option", { name: "Acme Corp" }));
    await user.click(screen.getByRole("tab", { name: "Sales Cart" }));
    await user.click(await screen.findByPlaceholderText("Search items..."));
    await user.click(
      await screen.findByRole("option", { name: /Panel Light/ })
    );
    await user.clear(screen.getByRole("textbox", { name: "Unit price row 1" }));
    await user.type(
      screen.getByRole("textbox", { name: "Unit price row 1" }),
      "500"
    );
    await user.click(screen.getByRole("button", { name: "Confirm SO" }));
    await user.click(await screen.findByRole("button", { name: "Confirm" }));

    await waitFor(() => {
      expect(confirmSalesOrder).toHaveBeenCalledWith(ORDER_ID);
    });
    expect(nav.pushed.at(-1)).toBe(
      `/selling-sales-orders/${ORDER_ID}?tab=sales-cart`
    );
  });
});
