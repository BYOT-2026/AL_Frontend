import { describe, expect, it } from "vitest";

import {
  budgetLedgerCategory,
  budgetMoneyDelta,
  formatBudgetDelta,
  formatBudgetMoney,
  isNegativeMoney,
  signedBudgetLedgerAmount,
} from "@/features/budget/model/format-budget";

describe("formatBudgetMoney", () => {
  it("keeps paise from the API string", () => {
    expect(formatBudgetMoney("1250.50")).toBe("₹1,250.50");
    expect(formatBudgetMoney("-20.00")).toBe("-₹20.00");
  });
});

describe("budget ledger display", () => {
  it("labels allocation rows and signs expense amounts from entry type", () => {
    expect(
      budgetLedgerCategory({ entryType: "allocation", category: null })
    ).toBe("Budget Allocation");
    expect(
      signedBudgetLedgerAmount({ entryType: "allocation", amount: "1000.00" })
    ).toBe("+₹1,000.00");
    expect(isNegativeMoney("-1.00")).toBe(true);
  });
});

describe("budgetMoneyDelta", () => {
  it("subtracts money strings without using number math", () => {
    expect(budgetMoneyDelta("60000.00", "50000.00")).toBe("10000.00");
    expect(budgetMoneyDelta("45000.50", "50000.00")).toBe("-4999.50");
    expect(budgetMoneyDelta("50000", "50000.00")).toBe("0.00");
    expect(budgetMoneyDelta("", "50000.00")).toBeNull();
  });

  it("signs the delta for display", () => {
    expect(formatBudgetDelta("10000.00")).toBe("+₹10,000.00");
    expect(formatBudgetDelta("-4999.50")).toBe("-₹4,999.50");
    expect(formatBudgetDelta("0.00")).toBe("₹0.00");
    expect(formatBudgetDelta(null)).toBe("—");
  });
});
