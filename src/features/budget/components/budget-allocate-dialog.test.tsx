import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { listBudgets } from "@/features/budget/api/budget-api";
import { BudgetAllocateDialog } from "@/features/budget/components/budget-allocate-dialog";

const userId = "01a25a80-3645-775a-ad4b-000000000001";

vi.mock("@/features/budget/api/budget-api", () => ({
  listBudgets: vi.fn(async () => []),
  upsertBudget: vi.fn(),
}));

vi.mock("@/features/users/api/list-users", () => ({
  listUsers: vi.fn(async () => ({
    items: [
      {
        id: userId,
        name: "Priya Shah",
        login: "priya",
        status: "active",
      },
    ],
    total: 1,
  })),
}));

afterEach(() => {
  cleanup();
  vi.mocked(listBudgets).mockResolvedValue([]);
});

describe("BudgetAllocateDialog", () => {
  it("collects a user and amount without leaving the page", () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BudgetAllocateDialog open onOpenChange={() => {}} />
      </QueryClientProvider>
    );

    expect(
      screen.getByRole("dialog", { name: "Allocate budget" })
    ).toBeVisible();
    expect(screen.getByLabelText(/User/)).toBeVisible();
    expect(screen.getByLabelText(/Current budget/)).toBeVisible();
    expect(screen.getByLabelText(/Revised budget/)).toBeVisible();
    expect(screen.getByText("Delta")).toBeVisible();
  });

  it("shows the selected user name instead of the user id", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BudgetAllocateDialog open onOpenChange={() => {}} />
      </QueryClientProvider>
    );

    await user.click(await screen.findByRole("combobox", { name: /User/ }));
    await user.click(await screen.findByRole("option", { name: "Priya Shah" }));

    expect(screen.getByRole("combobox", { name: /User/ })).toHaveTextContent(
      "Priya Shah"
    );
    expect(
      screen.getByRole("combobox", { name: /User/ })
    ).not.toHaveTextContent(userId);
  });

  it("keeps the user and amount fields outlined on the dialog", () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BudgetAllocateDialog open onOpenChange={() => {}} />
      </QueryClientProvider>
    );

    expect(screen.getByRole("combobox", { name: /User/ }).className).toContain(
      "border-foreground/25"
    );
    expect(screen.getByLabelText(/Revised budget/).className).toContain(
      "border-foreground/25"
    );
  });

  it("opens the user list at the same width as the user field", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BudgetAllocateDialog open onOpenChange={() => {}} />
      </QueryClientProvider>
    );

    await user.click(await screen.findByRole("combobox", { name: /User/ }));
    await screen.findByRole("listbox");
    expect(
      document.querySelector("[data-slot='select-content']")?.className
    ).toContain("w-(--anchor-width)");
  });

  it("shows current budget, revised budget, and the delta like an adjustment", async () => {
    vi.mocked(listBudgets).mockResolvedValue([
      {
        id: "bud-1",
        budgetNumber: "bgt-1",
        userId,
        userName: "Priya Shah",
        allocatedAmount: "50000.00",
        spent: "0.00",
        remaining: "50000.00",
        allocationDate: "2026-12-23",
        status: "active",
        remarks: null,
      },
    ]);
    const user = userEvent.setup();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <BudgetAllocateDialog open onOpenChange={() => {}} />
      </QueryClientProvider>
    );

    await user.click(await screen.findByRole("combobox", { name: /User/ }));
    await user.click(await screen.findByRole("option", { name: "Priya Shah" }));

    expect(await screen.findByLabelText(/Current budget/)).toHaveValue(
      "₹50,000.00"
    );
    await user.type(screen.getByLabelText(/Revised budget/), "60000");
    expect(screen.getByText("+₹10,000.00")).toBeVisible();
  });
});
