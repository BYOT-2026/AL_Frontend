import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { resolveGrnInvoiceExtractModelIds } from "@/features/grn/server/resolve-grn-invoice-extract-models";

describe("resolveGrnInvoiceExtractModelIds", () => {
  beforeEach(() => {
    delete process.env.GRN_INVOICE_EXTRACT_MODEL;
    delete process.env.GRN_INVOICE_EXTRACT_FALLBACK_MODEL;
  });

  afterEach(() => {
    delete process.env.GRN_INVOICE_EXTRACT_MODEL;
    delete process.env.GRN_INVOICE_EXTRACT_FALLBACK_MODEL;
  });

  it("uses primary code default when env is unset", () => {
    expect(resolveGrnInvoiceExtractModelIds()).toEqual(["gemini-3.5-flash-lite"]);
  });

  it("uses env and dedupes matching fallback", () => {
    process.env.GRN_INVOICE_EXTRACT_MODEL = "gemini-3.6-flash";
    process.env.GRN_INVOICE_EXTRACT_FALLBACK_MODEL = "gemini-3.8-flash";
    expect(resolveGrnInvoiceExtractModelIds()).toEqual([
      "gemini-3.6-flash",
      "gemini-3.8-flash",
    ]);
  });

  it("skips duplicate fallback", () => {
    process.env.GRN_INVOICE_EXTRACT_MODEL = "gemini-3.5-flash-lite";
    process.env.GRN_INVOICE_EXTRACT_FALLBACK_MODEL = "gemini-3.5-flash-lite";
    expect(resolveGrnInvoiceExtractModelIds()).toEqual(["gemini-3.5-flash-lite"]);
  });
});