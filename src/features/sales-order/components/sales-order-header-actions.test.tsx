import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SalesOrderDetailHeaderActions } from "./sales-order-detail-header-actions";

afterEach(() => {
  cleanup();
});

describe("Sales Order header actions", () => {
  it("provides billing and the recording and cancel menu actions", async () => {
    const user = userEvent.setup();
    const onRecordPayment = vi.fn();
    render(
      <SalesOrderDetailHeaderActions
        status="confirmed"
        showRequestEditAccess={false}
        onConfirm={vi.fn()}
        onBack={vi.fn()}
        onCancel={vi.fn()}
        onRequestEditAccess={vi.fn()}
        onExpressBill={vi.fn()}
        onRecordPayment={onRecordPayment}
        onRecordReturn={vi.fn()}
        onRecordExpense={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: "Back" })).toBeEnabled();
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

  it("shows Back, a white Save as draft, and Confirm SO on a draft", () => {
    render(
      <SalesOrderDetailHeaderActions
        status="draft"
        showRequestEditAccess={false}
        showSave
        onConfirm={vi.fn()}
        onBack={vi.fn()}
        onCancel={vi.fn()}
        onRequestEditAccess={vi.fn()}
        onSave={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: "Back" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Save as draft" })).toHaveClass(
      "bg-background"
    );
    expect(screen.getByRole("button", { name: "Confirm SO" })).toBeEnabled();
  });
});
