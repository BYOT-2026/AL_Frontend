import { describe, expect, it } from "vitest";

import { billingLedgerParticulars } from "./billing-ledger-particulars";

describe("billingLedgerParticulars", () => {
  it("turns a final order's comma-separated numbers into the demo sentence", () => {
    expect(
      billingLedgerParticulars({
        entry_type: "final_order",
        particulars: "so-26-27-003, reg-1",
      })
    ).toBe("Final Order from REG-1 of SO-26-27-003");
  });

  it("names a direct final order with no slips", () => {
    expect(
      billingLedgerParticulars({
        entry_type: "final_order",
        particulars: "so-26-27-003",
      })
    ).toBe("Final Order for SO-26-27-003");
  });

  it("keeps a payment particulars sentence from the backend", () => {
    expect(
      billingLedgerParticulars({
        entry_type: "payment",
        particulars: "Payment (UPI) · REF-30",
      })
    ).toBe("Payment (UPI) · REF-30");
  });

  it("keeps a particulars sentence the backend already formatted", () => {
    expect(
      billingLedgerParticulars({
        entry_type: "final_order",
        particulars: "Final Order from REG-1 of SO-26-27-003",
      })
    ).toBe("Final Order from REG-1 of SO-26-27-003");
  });
});
