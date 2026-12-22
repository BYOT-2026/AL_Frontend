import { describe, expect, it } from "vitest";

import {
  quantityLedgerEntryLabel,
  salesSlipKindLabel,
  salesSlipStatusLabel,
} from "@/features/sales-order/model/sales-slip-display";

describe("salesSlipDisplay", () => {
  it("uses demo slip type labels", () => {
    expect(salesSlipKindLabel("dc")).toBe("DC Slip");
    expect(salesSlipKindLabel("sample")).toBe("Sample Slip");
    expect(salesSlipKindLabel("regular")).toBe("Regular Slip");
  });

  it("formats slip status for display", () => {
    expect(salesSlipStatusLabel("partially_returned")).toBe(
      "Partially Returned"
    );
  });

  it("maps quantity ledger entry types", () => {
    expect(quantityLedgerEntryLabel("dc")).toBe("DC");
    expect(quantityLedgerEntryLabel("sample")).toBe("Sample");
    expect(quantityLedgerEntryLabel("final_order")).toBe("Final Order");
  });
});