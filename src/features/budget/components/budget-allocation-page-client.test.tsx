import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  DashboardChromeProvider,
  useDashboardChromeState,
} from "@/features/dashboard/providers/dashboard-chrome-provider";

const { grantedPermissions, searchParams } = vi.hoisted(() => ({
  grantedPermissions: new Set(["budget.manage", "budget.log"]),
  searchParams: { current: new URLSearchParams() },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/overview-budget-allocation",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => searchParams.current,
}));

vi.mock("@/features/auth/providers/auth-provider", () => ({
  useAuth: () => ({
    user: { id: "user-1" },
    isBootstrapping: false,
    hasPermission: (key: string) => grantedPermissions.has(key),
    reloadUser: vi.fn(),
  }),
}));

vi.mock("@/features/auth/hooks/use-is-signing-out", () => ({
  useIsSigningOut: () => false,
}));

vi.mock("@/features/settings/api/list-settings", () => ({
  listActiveSettingValues: vi.fn(async () => ["Travel", "Food"]),
}));

vi.mock("@/features/budget/api/budget-api", () => ({
  listBudgets: vi.fn(async () => [
    {
      id: "bud-1",
      budgetNumber: "bgt-1",
      userId: "user-1",
      userName: "Owner",
      allocatedAmount: "1000.00",
      spent: "0.00",
      remaining: "1000.00",
      allocationDate: "2026-12-23",
      status: "active",
      remarks: null,
    },
  ]),
  listBudgetLedger: vi.fn(async () => ({
    items: [
      {
        id: "led-1",
        entryType: "allocation",
        documentNumber: "bgt-26-27-001",
        userName: "Yashwanth Varma",
        date: "2026-12-23",
        amount: "50000.00",
        category: null,
        remarks: null,
      },
    ],
    total: 1,
  })),
  listSaleExpenses: vi.fn(async () => ({ items: [], total: 0 })),
  listSaleExpenseSummary: vi.fn(async () => []),
  createUserExpense: vi.fn(),
  markSaleExpensePaid: vi.fn(),
  upsertBudget: vi.fn(),
}));

import { BudgetAllocationPageClient } from "@/features/budget/components/budget-allocation-page-client";

function ChromeActions() {
  const chrome = useDashboardChromeState();
  return <>{chrome.actions}</>;
}

function renderBudgetPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={queryClient}>
      <DashboardChromeProvider>
        <ChromeActions />
        <BudgetAllocationPageClient />
      </DashboardChromeProvider>
    </QueryClientProvider>
  );
}

afterEach(() => {
  cleanup();
  grantedPermissions.clear();
  grantedPermissions.add("budget.manage");
  grantedPermissions.add("budget.log");
  searchParams.current = new URLSearchParams();
});

describe("BudgetAllocationPageClient", () => {
  it("left-aligns the ID, User, and Remarks columns", async () => {
    renderBudgetPage();

    await waitFor(() => {
      expect(screen.getByText("Yashwanth Varma")).toBeVisible();
    });

    for (const element of [
      screen.getByRole("columnheader", { name: "ID" }),
      screen.getByRole("columnheader", { name: "User" }),
      screen.getByRole("columnheader", { name: "Remarks" }),
      screen.getByText("BGT-26-27-001"),
      screen.getByText("Yashwanth Varma"),
      screen.getByText("—").closest("td"),
    ]) {
      const classes = element?.className.split(/\s+/) ?? [];
      expect(classes).toContain("text-left");
      expect(classes).not.toContain("text-center");
    }
    const headers = screen
      .getAllByRole("columnheader")
      .map((header) => header.textContent?.trim() ?? "");
    expect(headers.at(-1)).toBe("Date");
    expect(headers.indexOf("Date")).toBe(headers.indexOf("Amount") + 1);
  });

  it("shows Record general expense when the user can manage budgets", async () => {
    grantedPermissions.clear();
    grantedPermissions.add("budget.manage");
    renderBudgetPage();

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Allocate budget" })
      ).toBeVisible();
    });
    expect(
      screen.getByRole("button", { name: "Allocate budget" }).className
    ).toContain("bg-primary");
    const recordExpense = screen.getByRole("button", {
      name: "Record general expense",
    });
    expect(recordExpense).toBeVisible();
    expect(recordExpense.className).toContain("bg-background");
    expect(recordExpense.className).not.toContain("bg-primary");
    expect(
      recordExpense.compareDocumentPosition(
        screen.getByRole("button", { name: "Allocate budget" })
      ) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  it("shows Record general expense when the user can log expenses", async () => {
    grantedPermissions.clear();
    grantedPermissions.add("budget.log");
    renderBudgetPage();

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Record general expense" })
      ).toBeVisible();
    });
    expect(
      screen.queryByRole("button", { name: "Allocate budget" })
    ).not.toBeInTheDocument();
  });

  it("lets a log user record an expense without a user field", async () => {
    const user = userEvent.setup();
    grantedPermissions.clear();
    grantedPermissions.add("budget.log");
    renderBudgetPage();

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Record general expense" })
      ).toBeEnabled();
    });
    await user.click(
      screen.getByRole("button", { name: "Record general expense" })
    );

    const panel = screen.getByRole("region", {
      name: "Record general expense",
    });
    const ledgerSection = screen
      .getByRole("columnheader", { name: "ID" })
      .closest("section");
    expect(panel).toBeVisible();
    expect(ledgerSection?.contains(panel)).toBe(true);
    expect(
      screen.getByRole("button", { name: "Close Record general expense" })
    ).toBeVisible();
    expect(screen.queryByRole("combobox", { name: "User" })).toBeNull();
    expect(
      screen.queryByRole("columnheader", { name: "Particulars / Notes" })
    ).toBeNull();
    expect(
      panel.querySelector("th") &&
        screen.getAllByRole("columnheader", { name: "Remarks" }).length
    ).toBeGreaterThan(1);
    expect(screen.getByLabelText("Date")).toBeVisible();
    expect(screen.getByLabelText("Amount (₹)")).toBeVisible();
    expect(screen.getByLabelText("Remarks")).toBeVisible();
    expect(screen.getByRole("button", { name: "Record" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Add" })).toBeNull();
  });

  it("shows the stage id in the sale expense Stage ID column", async () => {
    const { listSaleExpenses } =
      await import("@/features/budget/api/budget-api");
    vi.mocked(listSaleExpenses).mockResolvedValue({
      items: [
        {
          id: "exp-1",
          expenseNumber: "exp-26-27-001",
          salesOrderNumber: "so-26-27-001",
          stage: "qt-26-27-004",
          customerName: "Acme",
          salesExecutiveName: "Priya",
          category: "Transport",
          expenseDate: "2026-12-23",
          amount: "450.00",
          remarks: null,
          status: "active",
          paymentStatus: "unpaid",
        },
      ],
      total: 1,
    });
    searchParams.current = new URLSearchParams("tab=sale");
    renderBudgetPage();

    const stageHeader = await screen.findByRole("columnheader", {
      name: "Stage ID",
    });
    expect(stageHeader).toBeVisible();
    expect(
      screen.queryByRole("columnheader", { name: "Reference" })
    ).toBeNull();
    const stageValue = await screen.findByText("QT-26-27-004");
    expect(stageValue).toBeVisible();
    expect(screen.queryByText("SO-26-27-001")).toBeNull();
    for (const element of [stageHeader, stageValue.closest("td")]) {
      const classes = element?.className.split(/\s+/) ?? [];
      expect(classes).toContain("text-left");
      expect(classes).not.toContain("text-center");
    }
    const headers = screen
      .getAllByRole("columnheader")
      .map((header) => header.textContent?.trim() ?? "");
    expect(headers.indexOf("Date")).toBe(headers.indexOf("Amount") + 1);
    expect(headers.indexOf("Payment Status")).toBe(headers.indexOf("Date") + 1);
  });

  it("hides Allocate budget and Record general expense on the sale tab", async () => {
    searchParams.current = new URLSearchParams("tab=sale");
    renderBudgetPage();

    await waitFor(() => {
      expect(screen.getByRole("tab", { name: "Sale Expenses" })).toBeVisible();
    });
    expect(
      screen.queryByRole("button", { name: "Allocate budget" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Record general expense" })
    ).not.toBeInTheDocument();
  });
});
