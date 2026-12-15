import { describe, expect, it } from "vitest";

import {
  geminiModelIdInputSchema,
  isAllowedGeminiModelId,
} from "@/lib/settings/gemini-model-setting-value";

describe("isAllowedGeminiModelId", () => {
  it("accepts Gemini base model ids", () => {
    expect(isAllowedGeminiModelId("gemini-3.5-flash-lite")).toBe(true);
    expect(isAllowedGeminiModelId("gemini-3.8-flash")).toBe(true);
  });

  it("rejects spaces and uppercase", () => {
    expect(isAllowedGeminiModelId("Gemini Flash")).toBe(false);
    expect(isAllowedGeminiModelId("")).toBe(false);
  });
});

describe("geminiModelIdInputSchema", () => {
  it("parses trimmed ids", () => {
    expect(geminiModelIdInputSchema.parse("  gemini-3.5-flash-lite ")).toBe(
      "gemini-3.5-flash-lite"
    );
  });
});