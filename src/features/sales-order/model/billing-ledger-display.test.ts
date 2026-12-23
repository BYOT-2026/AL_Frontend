import { describe, expect, it } from "vitest";

import { billingLedgerRowVisible } from "./billing-ledger-display";

describe("billingLedgerRowVisible", () => {
  it("hides a pending refund until it is approved", () => {
    expect(
      billingLedgerRowVisible({ entry_type: "refund", status: "pending" })
    ).toBe(false);
    expect(
      billingLedgerRowVisible({ entry_type: "refund", status: "rejected" })
    ).toBe(false);
    expect(
      billingLedgerRowVisible({ entry_type: "refund", status: "finalized" })
    ).toBe(true);
  });

  it("hides a pending sales-return credit until it is approved", () => {
    expect(
      billingLedgerRowVisible({
        entry_type: "credit_note",
        status: "pending",
      })
    ).toBe(false);
    expect(
      billingLedgerRowVisible({
        entry_type: "credit_note",
        status: "finalized",
      })
    ).toBe(true);
  });

  it("keeps draft and finalized final orders visible", () => {
    expect(
      billingLedgerRowVisible({ entry_type: "final_order", status: "draft" })
    ).toBe(true);
    expect(
      billingLedgerRowVisible({
        entry_type: "final_order",
        status: "finalized",
      })
    ).toBe(true);
  });
});
