import { describe, expect, it } from "vitest";
import { z } from "zod";

import { refinePanWhenPresent } from "@/lib/forms/pan-form-validation";
import { sanitizePanInput } from "@/lib/forms/validation";

function parsePan(pan: string) {
  return z
    .object({ pan: z.string() })
    .superRefine((data, ctx) => refinePanWhenPresent(data.pan, ctx))
    .safeParse({ pan });
}

describe("sanitizePanInput", () => {
  it("uppercases letters and removes non-alphanumeric characters", () => {
    expect(sanitizePanInput(" abcd12ef3! ")).toBe("ABCD12EF3");
  });

  it("caps at 10 characters", () => {
    expect(sanitizePanInput("ABCDEFGHIJKLMN")).toBe("ABCDEFGHIJ");
  });
});

describe("refinePanWhenPresent", () => {
  it("allows empty PAN", () => {
    expect(parsePan("").success).toBe(true);
  });

  it("rejects lowercase letters", () => {
    const result = parsePan("aaaaa1234a");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some(
          (i) => i.path[0] === "pan" && i.message.includes("capital")
        )
      ).toBe(true);
    }
  });

  it("rejects PAN shorter than 10 characters", () => {
    const result = parsePan("SHORT");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(
        result.error.issues.some(
          (i) => i.path[0] === "pan" && i.message.includes("10")
        )
      ).toBe(true);
    }
  });

  it("accepts a valid 10-character PAN", () => {
    expect(parsePan("AAAAA1234A").success).toBe(true);
  });
});