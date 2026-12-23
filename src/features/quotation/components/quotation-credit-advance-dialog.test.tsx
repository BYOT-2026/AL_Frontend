import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { QuotationCreditAdvanceDialog } from "@/features/quotation/components/quotation-credit-advance-dialog";

describe("QuotationCreditAdvanceDialog", () => {
  it("keeps submit disabled until credit or advance is chosen", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <QuotationCreditAdvanceDialog
        open
        onOpenChange={vi.fn()}
        quotationNumberLabel="QTN-1"
        onConfirm={onConfirm}
      />
    );

    expect(
      screen.getByRole("button", { name: "Submit to sales order" })
    ).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "Credit" }));
    await user.click(
      screen.getByRole("button", { name: "Submit to sales order" })
    );
    expect(onConfirm).toHaveBeenCalledWith(true);
  });

  it("confirms advance as is_credited false", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <QuotationCreditAdvanceDialog
        open
        onOpenChange={vi.fn()}
        onConfirm={onConfirm}
      />
    );

    await user.click(screen.getByRole("radio", { name: "Advance" }));
    await user.click(
      screen.getByRole("button", { name: "Submit to sales order" })
    );
    expect(onConfirm).toHaveBeenCalledWith(false);
  });
});
