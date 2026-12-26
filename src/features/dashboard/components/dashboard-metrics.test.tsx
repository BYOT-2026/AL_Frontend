import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import {
  DashboardCurrentOperations,
  DashboardOverviewMetrics,
  DashboardSalesRepPerformance,
} from "./dashboard-metrics";
import { currentDashboardFinancialYear } from "@/features/dashboard/model/dashboard-period";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/lib/api/client", () => ({ createAppApiClient: () => ({ get }) }));

afterEach(() => {
  cleanup();
  get.mockReset();
});

it("uses April 1 as the start of the current financial year", () => {
  expect(currentDashboardFinancialYear(new Date(2027, 2, 31))).toMatchObject({
    from_date: "2026-04-01",
    to_date: "2027-03-31",
  });
  expect(currentDashboardFinancialYear(new Date(2027, 3, 1))).toMatchObject({
    from_date: "2027-04-01",
    to_date: "2027-04-01",
  });
});

it("loads all eight widgets and applies period filters only to period metrics", async () => {
  const responses = new Map<string, unknown>([
    [
      "money-snapshot",
      {
        total_billed: "500.00",
        collected: "175.00",
        applied_credit_notes: "0.00",
        outstanding: "325.00",
        pending_refunds: "0.00",
      },
    ],
    [
      "leakage",
      {
        sales_return_count: 1,
        sales_return_qty: "2.000",
        wastage_count: 0,
        wastage_qty: "0.000",
        rtv_count: 0,
        rtv_qty: "0.000",
      },
    ],
    [
      "rep-performance",
      {
        items: [
          {
            sales_executive_id: "rep-1",
            sales_executive_name: "Priya Shah",
            reference_count: 10,
            billed_reference_count: 5,
            conversion_rate: "50.00",
            confirmed_so_count: 6,
            confirmed_so_value: "300.00",
            lost_enquiry_count: 0,
            sales_return_count: 1,
            overdue_sample_count: 0,
          },
        ],
      },
    ],
    [
      "inventory-procurement-pulse",
      {
        pending_purchase_qty: "5.000",
        draft_po_count: 2,
        submitted_po_count: 4,
        zero_stock_sku_count: 3,
        low_stock_sku_count: null,
      },
    ],
    ["unmapped-tally", { unmapped_tally_count: 1 }],
    ["stuck-sales-orders", { stuck_so_count: 2, stuck_so_value: "300.00" }],
    ["delivery-payment-status", { unpaid_count: 2, partial_count: 1 }],
    [
      "overdue-samples",
      { overdue_sample_count: 0, items: [], total: 0, limit: 10, offset: 0 },
    ],
  ]);
  get.mockImplementation(async (path: string) => ({
    data: responses.get(path.split("/").at(-1) ?? ""),
  }));
  const user = userEvent.setup();
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  function Metrics() {
    return (
      <>
        <DashboardOverviewMetrics />
        <DashboardSalesRepPerformance />
        <DashboardCurrentOperations />
      </>
    );
  }
  render(
    <QueryClientProvider client={client}>
      <Metrics />
    </QueryClientProvider>
  );
  expect(await screen.findByText("₹325.00")).toBeInTheDocument();
  const snapshot = within(
    screen.getByRole("figure", { name: "Amounts in rupees" })
  );
  expect(snapshot.getByText("Applied credit notes")).toBeInTheDocument();
  expect(snapshot.getByText("₹175.00")).toBeInTheDocument();
  expect(await screen.findByText("50.00%")).toBeInTheDocument();
  expect(screen.getByText("PS")).toBeInTheDocument();
  const poChart = within(
    await screen.findByRole("figure", { name: "Purchase orders by status" })
  );
  expect(poChart.getByText("Draft purchase orders")).toBeInTheDocument();
  expect(poChart.getByText("2")).toBeInTheDocument();
  expect(screen.getByText("Payment Status")).toBeInTheDocument();
  const paymentChart = within(
    screen.getByRole("figure", { name: "Unpaid and partially paid orders" })
  );
  expect(paymentChart.getByText("Partially paid orders")).toBeInTheDocument();
  expect(await screen.findByText("No overdue samples")).toBeInTheDocument();
  expect(
    await screen.findByRole("figure", { name: "Billing and collections" })
  ).toBeInTheDocument();
  expect(get).toHaveBeenCalledWith(
    "/api/v1/dashboard/money-snapshot",
    expect.objectContaining({
      query: expect.objectContaining({
        from_date: expect.stringMatching(/-04-01$/),
        to_date: expect.any(String),
      }),
    })
  );
  expect(get).toHaveBeenCalledWith(
    "/api/v1/dashboard/stuck-sales-orders",
    expect.objectContaining({ query: undefined })
  );
  const money = within(
    screen.getByRole("form", { name: "Money Snapshot date range" })
  );
  await user.click(money.getByLabelText("From"));
  const fromDialog = await screen.findByRole("dialog", {
    name: "Money Snapshot from date",
  });
  await user.click(within(fromDialog).getByRole("button", { name: /April 15/i }));
  await user.click(money.getByLabelText("To"));
  const toDialog = await screen.findByRole("dialog", {
    name: "Money Snapshot to date",
  });
  await user.click(within(toDialog).getByRole("button", { name: /December 20/i }));
  await user.click(money.getByRole("button", { name: "Apply dates" }));
  const trend = within(
    await screen.findByRole("figure", { name: "Billing and collections" })
  );
  await user.click(trend.getByRole("button", { name: "Columns" }));
  expect(trend.getByRole("button", { name: "Columns" })).toHaveAttribute(
    "aria-pressed",
    "true"
  );
  expect(get).toHaveBeenCalledWith(
    "/api/v1/dashboard/money-snapshot",
    expect.objectContaining({
      query: { from_date: "2026-04-15", to_date: "2026-12-20" },
    })
  );
  for (const title of ["Returns & Stock Losses", "Performance"]) {
    expect(
      within(
        screen.getByRole("form", { name: `${title} date range` })
      ).getByLabelText("From")
    ).not.toHaveTextContent("15");
  }
  await user.type(screen.getByLabelText("Low-stock threshold"), "5");
  await user.click(screen.getByRole("button", { name: "Apply" }));
  await waitFor(() =>
    expect(get).toHaveBeenCalledWith(
      "/api/v1/dashboard/inventory-procurement-pulse",
      expect.objectContaining({ query: { low_stock_threshold: "5" } })
    )
  );
});
