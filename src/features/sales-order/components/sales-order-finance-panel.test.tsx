import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SalesOrderFinancePanel } from "./sales-order-finance-panel";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import { createApiError } from "@/lib/api/errors";

const {
  recordSalesPayment,
  recordSalesExpense,
  listSalesTransactions,
  useSettingDropdownOptions,
} = vi.hoisted(() => ({
  recordSalesPayment: vi.fn(),
  recordSalesExpense: vi.fn(),
  listSalesTransactions: vi.fn(),
  useSettingDropdownOptions: vi.fn(),
}));

vi.mock("@/features/sales-order/api/record-sales-order-action", () => ({
  recordSalesPayment,
  recordSalesExpense,
}));
vi.mock("@/features/settings", () => ({
  useSettingDropdownOptions,
}));
vi.mock("@/features/settings/hooks/use-setting-dropdown-options", () => ({
  useSettingDropdownOptions,
  settingDropdownQueryKey: (type: string) => ["settings", "dropdown", type],
}));
vi.mock("@/features/sales-order/api/list-sales-transactions", async () => {
  const actual = await vi.importActual<
    typeof import("@/features/sales-order/api/list-sales-transactions")
  >("@/features/sales-order/api/list-sales-transactions");
  return {
    ...actual,
    listSalesTransactions,
  };
});

const order = {
  id: "so-1",
  referenceId: "reference-1",
} as SalesOrderDetail;

beforeEach(() => {
  useSettingDropdownOptions.mockReturnValue({
    data: ["Installation", "Other", "Packaging", "Site Visit", "Transport"],
    isLoading: false,
    isError: false,
  });
});

afterEach(() => {
  cleanup();
  useSettingDropdownOptions.mockReset();
});

function renderPaymentPanel(
  bypassRefundApproval = false,
  onSaved = vi.fn().mockResolvedValue(undefined)
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <SalesOrderFinancePanel
        action="payment"
        bypassRefundApproval={bypassRefundApproval}
        order={order}
        onClose={vi.fn()}
        onSaved={onSaved}
      />
    </QueryClientProvider>
  );
}

describe("sales order finance panel", () => {
  it("records a money-in payment from the ledger row", async () => {
    const user = userEvent.setup();
    listSalesTransactions.mockResolvedValue([]);
    recordSalesPayment.mockResolvedValue(undefined);
    renderPaymentPanel();
    expect(
      screen.getByRole("heading", { name: "Record Payment" })
    ).toBeVisible();
    expect(screen.getByRole("combobox", { name: "Flow" })).toHaveTextContent(
      "Money In"
    );
    await user.type(screen.getByRole("textbox", { name: "Amount" }), "1250.50");
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(recordSalesPayment).toHaveBeenCalledWith(
      "reference-1",
      expect.objectContaining({
        tx_type: "payment",
        amount: "1250.50",
        sales_order_id: "so-1",
        mode: "Received",
      })
    );
  });

  it("records a refund from the ledger row", async () => {
    const user = userEvent.setup();
    listSalesTransactions.mockResolvedValue([]);
    recordSalesPayment.mockResolvedValue(undefined);
    renderPaymentPanel();
    await user.click(screen.getByRole("combobox", { name: "Flow" }));
    await user.click(await screen.findByRole("option", { name: "Money Out" }));
    expect(screen.getByRole("combobox", { name: "Type" })).toHaveTextContent(
      "Refund"
    );
    await user.type(screen.getByRole("textbox", { name: "Amount" }), "80.00");
    await user.click(screen.getByRole("button", { name: "Request" }));
    const review = await screen.findByRole("dialog", { name: "Review refund" });
    expect(review).toHaveTextContent("₹80.00");
    expect(recordSalesPayment).not.toHaveBeenCalled();
    await user.click(within(review).getByRole("button", { name: "Request" }));
    expect(recordSalesPayment).toHaveBeenCalledWith(
      "reference-1",
      expect.objectContaining({
        tx_type: "refund",
        amount: "80.00",
        sales_order_id: "so-1",
        mode: "Refund",
      })
    );
  });

  it("records a bypassed refund immediately and displays the backend's finalized outcome", async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn().mockResolvedValue(undefined);
    listSalesTransactions.mockResolvedValue([]);
    recordSalesPayment.mockResolvedValue({ status: "finalized" });
    renderPaymentPanel(true, onSaved);
    await user.click(screen.getByRole("combobox", { name: "Flow" }));
    await user.click(await screen.findByRole("option", { name: "Money Out" }));
    await user.type(screen.getByRole("textbox", { name: "Amount" }), "80.00");
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(
      screen.queryByRole("dialog", { name: "Review refund" })
    ).not.toBeInTheDocument();
    await waitFor(() =>
      expect(onSaved).toHaveBeenCalledWith("Refund recorded.")
    );
  });

  it("refuses a credit note when no sales return is waiting", async () => {
    const user = userEvent.setup();
    listSalesTransactions.mockResolvedValue([]);
    recordSalesPayment.mockResolvedValue(undefined);
    renderPaymentPanel();
    await waitFor(() => {
      expect(listSalesTransactions).toHaveBeenCalled();
    });
    await user.click(screen.getByRole("combobox", { name: "Flow" }));
    await user.click(await screen.findByRole("option", { name: "Adjustment" }));
    expect(screen.getByRole("combobox", { name: "Type" })).toHaveTextContent(
      "Credit Note"
    );
    expect(
      await screen.findByText(
        "A credit note can only be entered against a sales return. Record and approve a sales return first."
      )
    ).toBeVisible();
    await user.type(screen.getByRole("textbox", { name: "Amount" }), "200.00");
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(recordSalesPayment).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Select the sales return for this credit note."
    );
    expect(screen.getByRole("textbox", { name: "Amount" })).toHaveValue(
      "200.00"
    );
  });

  it("finalizes a pending credit note from a sales return", async () => {
    const user = userEvent.setup();
    listSalesTransactions.mockResolvedValue([
      {
        id: "cn-1",
        tx_number: "cn-26-27-001",
        sales_order_id: "so-1",
        tx_type: "credit_note",
        status: "pending",
        amount: null,
        tx_date: "2026-12-22",
        reference_note: "SR-26-27-004",
        remarks: null,
        particulars: "Credit Note",
        stock_return_id: "sr-1",
      },
    ]);
    recordSalesPayment.mockResolvedValue(undefined);
    renderPaymentPanel();
    await waitFor(() => {
      expect(listSalesTransactions).toHaveBeenCalled();
    });
    await user.click(screen.getByRole("combobox", { name: "Flow" }));
    await user.click(await screen.findByRole("option", { name: "Adjustment" }));
    expect(
      await screen.findByRole("combobox", { name: "Sales return" })
    ).toBeVisible();
    await user.type(screen.getByRole("textbox", { name: "Amount" }), "350.00");
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(recordSalesPayment).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Select the sales return for this credit note."
    );
    expect(screen.getByRole("textbox", { name: "Amount" })).toHaveValue(
      "350.00"
    );
    await user.click(screen.getByRole("combobox", { name: "Sales return" }));
    await user.click(
      await screen.findByRole("option", { name: /SR-26-27-004/ })
    );
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(recordSalesPayment).toHaveBeenCalledWith(
      "reference-1",
      expect.objectContaining({
        tx_type: "credit_note",
        amount: "350.00",
        pending_credit_note_id: "cn-1",
      })
    );
  });

  it("records an expense from the ledger row", async () => {
    const user = userEvent.setup();
    useSettingDropdownOptions.mockReturnValue({
      data: ["Installation", "Other", "Packaging", "Site Visit", "Transport"],
      isLoading: false,
      isError: false,
    });
    recordSalesExpense.mockResolvedValue(undefined);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderFinancePanel
          action="expense"
          order={order}
          stageId="so-26-27-001"
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    expect(
      screen.getByRole("heading", { name: "Record Expenses" })
    ).toBeVisible();
    expect(
      await screen.findByRole("combobox", { name: "Transport" })
    ).toBeVisible();
    await user.type(screen.getByRole("textbox", { name: "Amount" }), "45.00");
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(recordSalesExpense).toHaveBeenCalledWith(
      "reference-1",
      expect.objectContaining({
        category: "Transport",
        amount: "45.00",
        sales_order_id: "so-1",
        stage: "so-26-27-001",
      })
    );
  });

  it("records a payment against a reference without a sales order", async () => {
    const user = userEvent.setup();
    listSalesTransactions.mockResolvedValue([]);
    recordSalesPayment.mockResolvedValue(undefined);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderFinancePanel
          action="payment"
          referenceId="reference-enquiry"
          documentLabel="Enquiry"
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    expect(screen.getByText("Enquiry")).toBeVisible();
    await user.click(screen.getByRole("combobox", { name: "Flow" }));
    expect(screen.queryByRole("option", { name: "Money Out" })).toBeNull();
    expect(screen.queryByRole("option", { name: "Adjustment" })).toBeNull();
    await user.keyboard("{Escape}");
    await user.type(screen.getByRole("textbox", { name: "Amount" }), "500.00");
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(recordSalesPayment).toHaveBeenCalledWith(
      "reference-enquiry",
      expect.objectContaining({
        tx_type: "payment",
        amount: "500.00",
        sales_order_id: null,
      })
    );
  });

  it("keeps the amount and shows the backend refusal", async () => {
    const user = userEvent.setup();
    listSalesTransactions.mockResolvedValue([]);
    recordSalesPayment.mockRejectedValue(
      createApiError({
        category: "validation",
        status: 422,
        code: "INVALID_REQUEST",
        message: "Amount must be greater than zero.",
      })
    );
    renderPaymentPanel();
    await user.type(screen.getByRole("textbox", { name: "Amount" }), "1250.50");
    await user.click(screen.getByRole("button", { name: "Record" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Amount must be greater than zero."
    );
    expect(screen.getByRole("textbox", { name: "Amount" })).toHaveValue(
      "1250.50"
    );
  });

  it("lists expense categories from settings", async () => {
    const user = userEvent.setup();
    useSettingDropdownOptions.mockReturnValue({
      data: ["Freight"],
      isLoading: false,
      isError: false,
    });
    recordSalesExpense.mockResolvedValue(undefined);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderFinancePanel
          action="expense"
          order={order}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    expect(
      await screen.findByRole("combobox", { name: "Freight" })
    ).toBeVisible();
    await user.click(screen.getByRole("combobox", { name: "Freight" }));
    expect(
      await screen.findByRole("option", { name: "Freight" })
    ).toBeVisible();
    expect(screen.queryByRole("option", { name: "Transport" })).toBeNull();
    expect(
      screen.getByRole("option", { name: "+ New Sales Expense Category" })
    ).toBeVisible();
  });

  it("opens the modal to add an expense category", async () => {
    const user = userEvent.setup();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <SalesOrderFinancePanel
          action="expense"
          order={order}
          onClose={vi.fn()}
          onSaved={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>
    );
    await user.click(
      await screen.findByRole("combobox", { name: "Transport" })
    );
    await user.click(
      await screen.findByRole("option", {
        name: "+ New Sales Expense Category",
      })
    );
    expect(
      await screen.findByRole("dialog", { name: "New sales expense category" })
    ).toBeVisible();
    expect(screen.getByRole("textbox", { name: "Category*" })).toBeVisible();
  });
});
