import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FinalOrderDetailHeaderActions } from "./final-order-detail-header-actions";

afterEach(() => {
  cleanup();
});

describe("Final Order header actions", () => {
  it("shows Back, Actions, Save, and Submit on a draft", async () => {
    const user = userEvent.setup();
    const onRecordPayment = vi.fn();
    render(
      <FinalOrderDetailHeaderActions
        status="draft"
        onBack={vi.fn()}
        onSave={vi.fn()}
        onSubmit={vi.fn()}
        onRecordPayment={onRecordPayment}
        onRecordReturn={vi.fn()}
        onRecordExpense={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: "Back" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
    expect(
      screen.getByRole("button", { name: "Back" }).parentElement?.className
    ).toContain("w-full");
    await user.click(screen.getByRole("button", { name: "Actions" }));
    for (const label of ["Record Payment", "Record Return", "Record Expense"]) {
      expect(
        await screen.findByRole("menuitem", { name: label })
      ).toBeInTheDocument();
    }
    await user.click(screen.getByRole("menuitem", { name: "Record Payment" }));
    expect(onRecordPayment).toHaveBeenCalledTimes(1);
  });

  it("hides Save and Submit after the final order is submitted", () => {
    render(
      <FinalOrderDetailHeaderActions
        status="submitted"
        onBack={vi.fn()}
        onSave={vi.fn()}
        onSubmit={vi.fn()}
        onRecordPayment={vi.fn()}
        onRecordReturn={vi.fn()}
        onRecordExpense={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: "Back" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Actions" })).toBeEnabled();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Submit" })).toBeNull();
  });
});
