import { describe, expect, it } from "vitest";

import {
  gstRateSettingValueSchema,
  normalizeGstRateSettingDigits,
  sanitizeGstRateSettingInput,
} from "@/lib/settings/gst-rate-setting-value";

describe("gstRateSettingValueSchema", () => {
  it("accepts digit-only rates", () => {
    expect(gstRateSettingValueSchema.safeParse("18").success).toBe(true);
    expect(gstRateSettingValueSchema.safeParse("0").success).toBe(true);
  });

  it("rejects non-digit input", () => {
    expect(gstRateSettingValueSchema.safeParse("18%").success).toBe(false);
    expect(gstRateSettingValueSchema.safeParse("12.5").success).toBe(false);
    expect(gstRateSettingValueSchema.safeParse("abc").success).toBe(false);
  });
});

describe("sanitizeGstRateSettingInput", () => {
  it("strips non-digits", () => {
    expect(sanitizeGstRateSettingInput("18%")).toBe("18");
    expect(sanitizeGstRateSettingInput("a1b2")).toBe("12");
  });

  it("drops leading zeros", () => {
    expect(sanitizeGstRateSettingInput("018")).toBe("18");
    expect(sanitizeGstRateSettingInput("00")).toBe("0");
  });
});

describe("normalizeGstRateSettingDigits", () => {
  it("canonicalizes leading zeros", () => {
    expect(normalizeGstRateSettingDigits("018")).toBe("18");
    expect(normalizeGstRateSettingDigits("0")).toBe("0");
  });
});

describe("gstRateSettingValueSchema leading zeros", () => {
  it("parses 018 as 18", () => {
    const parsed = gstRateSettingValueSchema.safeParse("018");
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toBe("18");
    }
  });
});