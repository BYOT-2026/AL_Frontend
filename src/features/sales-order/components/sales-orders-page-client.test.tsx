import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SalesOrderListItem } from "@/features/sales-order/model/sales-order.types";
import { DashboardChromeProvider } from "@/features/dashboard/providers/dashboard-chrome-provider";

const { listSalesOrders, nav } = vi.hoisted(() => ({
  listSalesOrders: vi.fn(),
  nav: {
    search: "",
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
    usePathname: () => "/selling-sales-orders",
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

vi.mock("@/features/sales-order/api/list-sales-orders", () => ({
  listSalesOrders,
}));

import { SalesOrdersPageClient } from "@/features/sales-order/components/sales-orders-page-client";

function order(
  overrides: Pick<SalesOrderListItem, "id" | "salesOrderNumber">
): SalesOrderListItem {
  return {
    orderDate: "2026-12-21",
    status: "confirmed",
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

const orders = [
  order({ id: "so-1", salesOrderNumber: "SO-0001" }),
  order({ id: "so-2", salesOrderNumber: "SO-0002" }),
];

afterEach(() => {
  cleanup();
  nav.search = "";
  nav.listeners.clear();
  vi.clearAllMocks();
});

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <DashboardChromeProvider>
        <SalesOrdersPageClient />
      </DashboardChromeProvider>
    </QueryClientProvider>
  );
}

function mockList() {
  listSalesOrders.mockImplementation(async (query: { q?: string }) => {
    const q = query.q?.trim().toLowerCase() ?? "";
    const items = q
      ? orders.filter((row) => row.salesOrderNumber.toLowerCase().includes(q))
      : orders;
    return { items, total: items.length, limit: 50, offset: 0 };
  });
}

describe("Sales orders list search", () => {
  it("keeps a matching order ID in search and filters the list", async () => {
    const user = userEvent.setup();
    mockList();
    renderPage();
    expect(await screen.findByText("SO-0001")).toBeVisible();
    expect(screen.getByText("SO-0002")).toBeVisible();

    const search = screen.getByRole("searchbox", {
      name: "Search sales orders",
    });
    await user.type(search, "SO-0001");

    expect(search).toHaveValue("SO-0001");
    await waitFor(() => {
      expect(screen.getByText("SO-0001")).toBeVisible();
      expect(screen.queryByText("SO-0002")).not.toBeInTheDocument();
    });
  });

  it("keeps a non-matching query and shows no matching orders", async () => {
    const user = userEvent.setup();
    mockList();
    renderPage();
    expect(await screen.findByText("SO-0001")).toBeVisible();

    const search = screen.getByRole("searchbox", {
      name: "Search sales orders",
    });
    await user.type(search, "NO-SUCH-ORDER");

    expect(search).toHaveValue("NO-SUCH-ORDER");
    await waitFor(() => {
      expect(screen.queryByText("SO-0001")).not.toBeInTheDocument();
      expect(screen.queryByText("SO-0002")).not.toBeInTheDocument();
    });
  });

  it("restores the full list after the search is cleared", async () => {
    const user = userEvent.setup();
    mockList();
    renderPage();
    const search = await screen.findByRole("searchbox", {
      name: "Search sales orders",
    });
    await user.type(search, "SO-0001");
    await waitFor(() => {
      expect(screen.queryByText("SO-0002")).not.toBeInTheDocument();
    });

    await user.clear(search);

    expect(search).toHaveValue("");
    await waitFor(() => {
      expect(screen.getByText("SO-0001")).toBeVisible();
      expect(screen.getByText("SO-0002")).toBeVisible();
    });
  });
});
