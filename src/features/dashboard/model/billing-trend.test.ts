import { expect, it } from "vitest";
import { billingPeriods, billingScale, rupees } from "./billing-trend";
it("covers each day once across leap days and short periods", () => {
  const periods = billingPeriods({
    from_date: "2024-02-26",
    to_date: "2024-03-03",
  });
  expect(periods).toHaveLength(6);
  expect(periods[0].from_date).toBe("2024-02-26");
  expect(periods[5].to_date).toBe("2024-03-03");
  periods
    .slice(1)
    .forEach((period, i) =>
      expect(
        Date.parse(period.from_date) - Date.parse(periods[i].to_date)
      ).toBe(86400000)
    );
  expect(
    billingPeriods({ from_date: "2026-12-01", to_date: "2026-12-03" })
  ).toHaveLength(3);
});
it("plots negative net collections below zero and preserves exact currency", () => {
  expect(billingScale(["3.00", "-1.00"])).toMatchObject({
    baseline: 75,
    points: [0, 100],
  });
  expect(billingScale(["0", "0.00"])).toBeNull();
  expect(billingScale(["0.01"])?.ticks).toEqual([
    "₹0.04",
    "₹0.03",
    "₹0.02",
    "₹0.01",
    "₹0",
  ]);
  expect(rupees("123456789.05")).toBe("₹12,34,56,789.05");
});
