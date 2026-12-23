import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { QuotationCancelDialog } from "@/features/quotation/components/quotation-cancel-dialog";

vi.mock(
  "@/features/quotation/components/quotation-cancel-reason-select",
  () => ({
    QuotationCancelReasonSelect: ({
      id,
      value,
      onValueChange,
    }: {
      id?: string;
      value: string;
      onValueChange: (value: string) => void;
    }) => (
      <select
        id={id}
        aria-label="Reason code"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
      >
        <option value="">Select</option>
        <option value="customer_request">Customer request</option>
      </select>
    ),
  })
);

describe("QuotationCancelDialog", () => {
  it("requires a reason before cancelling", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <QuotationCancelDialog
        open
        onOpenChange={() => {}}
        quotationLabel="QTN-26-27-001"
        onConfirm={onConfirm}
      />
    );

    expect(
      screen.getByRole("heading", { name: "Cancel quotation?" })
    ).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Cancel quotation" }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText("Select a reason code.")).toBeVisible();

    await user.selectOptions(
      screen.getByLabelText("Reason code"),
      "customer_request"
    );
    await user.click(screen.getByRole("button", { name: "Cancel quotation" }));
    expect(onConfirm).toHaveBeenCalledWith("customer_request");
  });
});
