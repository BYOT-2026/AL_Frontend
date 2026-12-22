import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SalesOrderDetailHeaderActions } from "./sales-order-detail-header-actions";

describe("Sales Order header actions", () => {
  it("provides billing and the recording and cancel menu actions", async () => {
    const user = userEvent.setup();
    const onRecordPayment = vi.fn();
    render(
      <SalesOrderDetailHeaderActions
        status="confirmed"
        showRequestEditAccess={false}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
        onRequestEditAccess={vi.fn()}
        onExpressBill={vi.fn()}
        onRecordPayment={onRecordPayment}
        onRecordReturn={vi.fn()}
        onRecordExpense={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: "Express Bill" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "Actions" }));
    for (const label of [
      "Record Payment",
      "Record Return",
      "Record Expense",
      "Cancel",
    ]) {
      expect(
        await screen.findByRole("menuitem", { name: label })
      ).toBeInTheDocument();
    }
    await user.click(screen.getByRole("menuitem", { name: "Record Payment" }));
    expect(onRecordPayment).toHaveBeenCalledTimes(1);
  });
});
