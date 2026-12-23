import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SalesOrderLedgersTab } from "@/features/sales-order/components/sales-order-ledgers-tab";

const {
  listQuantityLedger,
  listBillingLedger,
  listExpenseLedger,
  useSettingDropdownOptions,
} = vi.hoisted(() => ({
  listQuantityLedger: vi.fn(),
  listBillingLedger: vi.fn(),
  listExpenseLedger: vi.fn(),
  useSettingDropdownOptions: vi.fn(),
}));

vi.mock("@/features/sales-order/api/list-sales-order-ledgers", () => ({
  listQuantityLedger,
  listBillingLedger,
  listExpenseLedger,
}));
vi.mock("@/features/settings", () => ({
  useSettingDropdownOptions,
}));
vi.mock("@/features/settings/hooks/use-setting-dropdown-options", () => ({
  useSettingDropdownOptions,
  settingDropdownQueryKey: (type: string) => ["settings", "dropdown", type],
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Sales order ledgers", () => {
  it("shows empty ledgers and a zero net balance before the order is saved", () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderLedgersTab referenceId={null} />
      </QueryClientProvider>
    );
    expect(screen.getByText(/Net Balance:/)).toHaveTextContent("₹0.00");
    expect(screen.getByText("No ledger entries yet.")).toBeVisible();
    expect(listQuantityLedger).not.toHaveBeenCalled();
    expect(listBillingLedger).not.toHaveBeenCalled();
    expect(listExpenseLedger).not.toHaveBeenCalled();
  });

  it("shows quantity ledger amounts without trailing decimals", async () => {
    listQuantityLedger.mockResolvedValue({
      total: 1,
      limit: 20,
      offset: 0,
      items: [
        {
          document_id: "fo-1",
          document_number: "FD-26-27-003",
          event_date: "2026-12-22",
          created_at: "2026-12-22T00:00:00Z",
          entry_type: "final_order",
          item_id: "item-1",
          item_name: "Panel Light",
          uom: "PCS",
          issued: "100.000",
          returned: "0.000",
          billed: "100.000",
          net: "100.000",
          unbilled: "0.000",
          facilities: [
            {
              facility_id: "store",
              facility_name: "Store 1",
              issued: "100.000",
              returned: "0.000",
            },
          ],
        },
      ],
    });
    listBillingLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      net_balance: "0.00",
      items: [],
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderLedgersTab referenceId="ref-1" />
      </QueryClientProvider>
    );
    const row = await screen.findByRole("row", { name: /Panel Light/ });
    const headers = screen.getAllByRole("columnheader");
    const cells = within(row).getAllByRole("cell");
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Billed" }))
      ]
    ).toHaveTextContent(/^100$/);
    expect(
      cells[headers.indexOf(screen.getByRole("columnheader", { name: "Net" }))]
    ).toHaveTextContent(/^100$/);
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Unbilled" }))
      ]
    ).toHaveTextContent(/^0$/);
    expect(screen.queryByText("100.000")).not.toBeInTheDocument();
    expect(screen.queryByText("0.000")).not.toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Item Name" })).toHaveClass(
      "text-left"
    );
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Item Name" }))
      ]
    ).toHaveClass("text-left");
    expect(screen.getByRole("columnheader", { name: "Date" })).toHaveClass(
      "text-left"
    );
    expect(
      cells[headers.indexOf(screen.getByRole("columnheader", { name: "Date" }))]
    ).toHaveClass("text-left");
    for (const name of [
      "ID",
      "Type",
      "Issued",
      "Returned",
      "Billed",
      "Net",
      "Unbilled",
    ]) {
      expect(screen.getByRole("columnheader", { name })).toHaveClass(
        "text-center"
      );
      expect(
        cells[headers.indexOf(screen.getByRole("columnheader", { name }))]
      ).toHaveClass("text-center");
    }
  });

  it("shows final order particulars as the demo sentence", async () => {
    const user = userEvent.setup();
    listQuantityLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      items: [],
    });
    listBillingLedger.mockResolvedValue({
      total: 1,
      limit: 20,
      offset: 0,
      net_balance: "100000.00",
      items: [
        {
          document_id: "fo-1",
          document_number: "fo-26-27-003",
          event_date: "2026-12-22",
          created_at: "2026-12-22T00:00:00Z",
          entry_type: "final_order",
          status: "draft",
          particulars: "so-26-27-003, reg-1",
          billed: "100000.00",
          money_in: null,
          money_out: null,
          adjustment: null,
          balance: "100000.00",
          stock_return_id: null,
          tally_invoice_no: null,
        },
      ],
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderLedgersTab referenceId="ref-1" />
      </QueryClientProvider>
    );
    await user.click(screen.getByRole("tab", { name: "Billing & Payments" }));
    expect(
      await screen.findByText("Final Order from REG-1 of SO-26-27-003")
    ).toBeVisible();
    expect(screen.queryByText("so-26-27-003, reg-1")).not.toBeInTheDocument();
    expect(screen.queryByText("draft")).not.toBeInTheDocument();
    const billingRow = screen.getByRole("row", {
      name: /Final Order from REG-1 of SO-26-27-003/,
    });
    const billingHeaders = screen.getAllByRole("columnheader");
    const billingCells = within(billingRow).getAllByRole("cell");
    for (const name of ["Date", "ID", "Particulars"]) {
      expect(screen.getByRole("columnheader", { name })).toHaveClass(
        "text-left"
      );
      expect(
        billingCells[
          billingHeaders.indexOf(screen.getByRole("columnheader", { name }))
        ]
      ).toHaveClass("text-left");
    }
    expect(screen.getByRole("columnheader", { name: "Type" })).toHaveClass(
      "text-center"
    );
    expect(
      billingCells[
        billingHeaders.indexOf(
          screen.getByRole("columnheader", { name: "Type" })
        )
      ]
    ).toHaveClass("text-center");
    for (const name of [
      "Billed",
      "Money In",
      "Money Out",
      "Adjustments",
      "Balance",
    ]) {
      expect(screen.getByRole("columnheader", { name })).toHaveClass(
        "text-right"
      );
      expect(
        billingCells[
          billingHeaders.indexOf(screen.getByRole("columnheader", { name }))
        ]
      ).toHaveClass("text-right");
    }
  });

  it("hides a pending refund until it is approved", async () => {
    const user = userEvent.setup();
    listQuantityLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      items: [],
    });
    listBillingLedger.mockResolvedValue({
      total: 2,
      limit: 20,
      offset: 0,
      net_balance: "100000.00",
      items: [
        {
          document_id: "fo-1",
          document_number: "fo-26-27-003",
          event_date: "2026-12-22",
          created_at: "2026-12-22T00:00:00Z",
          entry_type: "final_order",
          status: "draft",
          particulars: "so-26-27-003, reg-1",
          billed: "100000.00",
          money_in: null,
          money_out: null,
          adjustment: null,
          balance: "100000.00",
          stock_return_id: null,
          tally_invoice_no: null,
        },
        {
          document_id: "rf-1",
          document_number: "rf-1",
          event_date: "2026-12-22",
          created_at: "2026-12-22T01:00:00Z",
          entry_type: "refund",
          status: "pending",
          particulars: "Refund (Recorded)",
          billed: null,
          money_in: null,
          money_out: "500.00",
          adjustment: null,
          balance: null,
          stock_return_id: null,
          tally_invoice_no: null,
        },
      ],
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderLedgersTab referenceId="ref-1" />
      </QueryClientProvider>
    );
    await user.click(screen.getByRole("tab", { name: "Billing & Payments" }));
    expect(
      await screen.findByText("Final Order from REG-1 of SO-26-27-003")
    ).toBeVisible();
    expect(screen.queryByText("Refund (Recorded)")).not.toBeInTheDocument();
    expect(screen.queryByText("pending")).not.toBeInTheDocument();
  });

  it("shows billing types as Received, Refund, and Credit Note", async () => {
    const user = userEvent.setup();
    listQuantityLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      items: [],
    });
    listBillingLedger.mockResolvedValue({
      total: 3,
      limit: 20,
      offset: 0,
      net_balance: "-500.00",
      items: [
        {
          document_id: "rcv-1",
          document_number: "rcv-26-27-001",
          event_date: "2026-12-23",
          created_at: "2026-12-23T00:00:00Z",
          entry_type: "payment",
          status: "finalized",
          particulars: "skdhakshd",
          billed: null,
          money_in: "1000.00",
          money_out: null,
          adjustment: null,
          balance: "-1000.00",
          stock_return_id: null,
          tally_invoice_no: null,
        },
        {
          document_id: "rf-1",
          document_number: "rf-26-27-001",
          event_date: "2026-12-23",
          created_at: "2026-12-23T01:00:00Z",
          entry_type: "refund",
          status: "finalized",
          particulars: "Refund (Recorded)",
          billed: null,
          money_in: null,
          money_out: "200.00",
          adjustment: null,
          balance: "-800.00",
          stock_return_id: null,
          tally_invoice_no: null,
        },
        {
          document_id: "cn-1",
          document_number: "cn-26-27-001",
          event_date: "2026-12-23",
          created_at: "2026-12-23T02:00:00Z",
          entry_type: "credit_note",
          status: "finalized",
          particulars: "Credit Note",
          billed: null,
          money_in: null,
          money_out: null,
          adjustment: "100.00",
          balance: "-900.00",
          stock_return_id: null,
          tally_invoice_no: null,
        },
      ],
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderLedgersTab referenceId="ref-1" />
      </QueryClientProvider>
    );
    await user.click(screen.getByRole("tab", { name: "Billing & Payments" }));
    const paymentRow = await screen.findByRole("row", {
      name: /rcv-26-27-001/i,
    });
    const refundRow = screen.getByRole("row", { name: /rf-26-27-001/i });
    const creditRow = screen.getByRole("row", { name: /cn-26-27-001/i });
    const headers = screen.getAllByRole("columnheader");
    const typeIndex = headers.indexOf(
      screen.getByRole("columnheader", { name: "Type" })
    );
    expect(
      within(paymentRow).getAllByRole("cell")[typeIndex]
    ).toHaveTextContent(/^Received$/);
    expect(within(refundRow).getAllByRole("cell")[typeIndex]).toHaveTextContent(
      /^Refund$/
    );
    expect(within(creditRow).getAllByRole("cell")[typeIndex]).toHaveTextContent(
      /^Credit Note$/
    );
    expect(screen.queryByText("Payment")).not.toBeInTheDocument();
  });

  it("opens the Tally Invoice Mapping popover on a final order ID", async () => {
    const user = userEvent.setup();
    listQuantityLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      items: [],
    });
    listBillingLedger.mockResolvedValue({
      total: 1,
      limit: 20,
      offset: 0,
      net_balance: "100000.00",
      items: [
        {
          document_id: "fo-1",
          document_number: "fo-26-27-003",
          event_date: "2026-12-22",
          created_at: "2026-12-22T00:00:00Z",
          entry_type: "final_order",
          status: "draft",
          particulars: "so-26-27-003, reg-1",
          billed: "100000.00",
          money_in: null,
          money_out: null,
          adjustment: null,
          balance: "100000.00",
          stock_return_id: null,
          tally_invoice_no: "TALLY/001",
        },
      ],
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderLedgersTab referenceId="ref-1" />
      </QueryClientProvider>
    );
    await user.click(screen.getByRole("tab", { name: "Billing & Payments" }));
    await user.click(
      await screen.findByRole("button", {
        name: "FO-26-27-003. View Tally invoice mapping",
      })
    );
    expect(await screen.findByText("Tally Invoice Mapping")).toBeVisible();
    expect(screen.getByText("TALLY/001")).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Open in Tally Mapper" })
    ).toHaveAttribute("href", "/selling-final-orders/fo-1?tab=billing");
  });

  it("shows expense status in its own column and hides the active badge", async () => {
    const user = userEvent.setup();
    listQuantityLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      items: [],
    });
    listBillingLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      net_balance: "0.00",
      items: [],
    });
    listExpenseLedger.mockResolvedValue({
      total: 2,
      limit: 20,
      offset: 0,
      total_active: "1000.00",
      items: [
        expenseRow({
          id: "exp-1",
          expense_number: "exp-26-27-002",
          category: "Transport",
          status: "active",
          payment_status: "unpaid",
        }),
        expenseRow({
          id: "exp-2",
          expense_number: "exp-26-27-003",
          category: "Packaging",
          status: "cancelled",
          payment_status: "paid",
        }),
      ],
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderLedgersTab referenceId="ref-1" />
      </QueryClientProvider>
    );
    await user.click(screen.getByRole("tab", { name: "Expenses" }));
    const unpaidRow = await screen.findByRole("row", { name: /EXP-26-27-002/ });
    const paidRow = screen.getByRole("row", { name: /EXP-26-27-003/ });
    const headers = screen.getAllByRole("columnheader");
    const categoryIndex = headers.indexOf(
      screen.getByRole("columnheader", { name: "Category" })
    );
    const statusIndex = headers.indexOf(
      screen.getByRole("columnheader", { name: "Status" })
    );
    const totalIndex = headers.indexOf(
      screen.getByRole("columnheader", { name: "Total" })
    );
    expect(categoryIndex).toBeGreaterThanOrEqual(0);
    expect(statusIndex).toBeGreaterThan(totalIndex);
    expect(
      within(unpaidRow).getAllByRole("cell")[categoryIndex]
    ).toHaveTextContent(/^Transport$/);
    expect(
      within(unpaidRow).getAllByRole("cell")[statusIndex]
    ).toHaveTextContent(/^Unpaid$/);
    expect(
      within(paidRow).getAllByRole("cell")[categoryIndex]
    ).toHaveTextContent(/Packaging/);
    expect(
      within(paidRow).getAllByRole("cell")[categoryIndex]
    ).toHaveTextContent(/Cancelled/);
    expect(within(paidRow).getAllByRole("cell")[statusIndex]).toHaveTextContent(
      /^Paid$/
    );
    expect(screen.queryByText(/^active$/i)).not.toBeInTheDocument();
    const unpaidCells = within(unpaidRow).getAllByRole("cell");
    for (const name of ["Date", "ID", "Particulars"]) {
      expect(screen.getByRole("columnheader", { name })).toHaveClass(
        "text-left"
      );
      expect(
        unpaidCells[headers.indexOf(screen.getByRole("columnheader", { name }))]
      ).toHaveClass("text-left");
    }
    for (const name of ["Category", "Status"]) {
      expect(screen.getByRole("columnheader", { name })).toHaveClass(
        "text-center"
      );
      expect(
        unpaidCells[headers.indexOf(screen.getByRole("columnheader", { name }))]
      ).toHaveClass("text-center");
    }
    for (const name of ["Amount", "Total"]) {
      expect(screen.getByRole("columnheader", { name })).toHaveClass(
        "text-right"
      );
      expect(
        unpaidCells[headers.indexOf(screen.getByRole("columnheader", { name }))]
      ).toHaveClass("text-right");
    }
  });
});

function expenseRow(
  overrides: Partial<{
    id: string;
    expense_number: string;
    category: string;
    status: string;
    payment_status: string;
  }>
) {
  return {
    id: "exp-1",
    expense_number: "exp-26-27-002",
    reference_id: "ref-1",
    sales_order_id: "so-1",
    category: "Transport",
    expense_date: "2026-12-23",
    amount: "1000.00",
    running_total: "1000.00",
    remarks: "asjkhfskhfdsa",
    status: "active",
    payment_status: "unpaid",
    paid_at: null,
    paid_by: null,
    created_at: "2026-12-23T00:00:00Z",
    created_by: null,
    updated_at: "2026-12-23T00:00:00Z",
    updated_by: null,
    ...overrides,
  };
}

describe("reference ledgers without a sales order", () => {
  it("opens record expense from a saved enquiry or quotation reference", async () => {
    listQuantityLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      items: [],
    });
    listBillingLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      items: [],
      net_balance: "0.00",
    });
    listExpenseLedger.mockResolvedValue({
      total: 0,
      limit: 20,
      offset: 0,
      items: [],
      total_active: "0.00",
    });
    useSettingDropdownOptions.mockReturnValue({
      data: ["Transport"],
      isLoading: false,
      isError: false,
    });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderLedgersTab
          referenceId="ref-enquiry"
          documentLabel="Enquiry"
          recordAction="expense"
          onCloseRecord={() => {}}
          onRecorded={async () => {}}
        />
      </QueryClientProvider>
    );
    expect(
      await screen.findByRole("heading", { name: "Record Expenses" })
    ).toBeVisible();
    expect(screen.getByText("Enquiry")).toBeVisible();
  });
});
