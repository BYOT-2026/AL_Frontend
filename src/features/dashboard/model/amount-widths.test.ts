import { expect, it } from "vitest";
import { amountWidths } from "./amount-widths";
it("scales decimal amounts together without rounding through floating point", () => {
  expect(
    amountWidths(["9007199254740993.00", "4503599627370496.5", "0"])
  ).toEqual(["100.00%", "50.00%", "0.00%"]);
  expect(amountWidths(["0", "0.00"])).toEqual(["0.00%", "0.00%"]);
  expect(amountWidths(["-1", "2"])).toBeNull();
});
