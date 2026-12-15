import { describe, expect, it } from "vitest";

import {
  extractGrnInvoicePartNumberFromText,
  grnInvoiceMaterialDisplayDescription,
  sanitizeGrnInvoicePartNumber,
  stripGrnInvoiceEanEocFromText,
} from "@/features/grn/model/grn-invoice-identifiers";

/** Values observed in ~/Downloads/WhatsApp Unknown 2026-12-12 at 13.11.21 (Signify / Shrey). */
const SIGNIFY_SAMPLES = {
  material12: "919215850349",
  ean13: "8721103157430",
  eoc15: "872110315743000",
  compoundMaterial:
    "72061893919215851232 - 919215851232\n582102 PHILIPS Lucidus Wall 1H Up E27",
  materialBlock:
    "915006705002\nPhilips iluminAir beamer 1225mm GT WD\nEOC: 872110315743000\nEAN: 8721103157430",
} as const;

describe("stripGrnInvoiceEanEocFromText", () => {
  it("removes labelled EAN and EOC lines (Signify layout)", () => {
    expect(
      stripGrnInvoiceEanEocFromText(
        "Philips iluminAir EOC: 872110315743000 EAN: 8721103157430"
      )
    ).toBe("Philips iluminAir");
  });
});

describe("extractGrnInvoicePartNumberFromText", () => {
  it("reads leading 12-digit material code", () => {
    expect(
      extractGrnInvoicePartNumberFromText(SIGNIFY_SAMPLES.materialBlock)
    ).toBe("915006705002");
  });

  it("reads 12 digits after hyphen in compound material string", () => {
    expect(
      extractGrnInvoicePartNumberFromText(SIGNIFY_SAMPLES.compoundMaterial)
    ).toBe("919215851232");
  });

  it("reads Shrey Part No. with trailing letter", () => {
    expect(extractGrnInvoicePartNumberFromText("919215851242N")).toBe(
      "919215851242"
    );
  });
});

describe("sanitizeGrnInvoicePartNumber", () => {
  it("keeps 12-digit part numbers", () => {
    expect(sanitizeGrnInvoicePartNumber("919215850349")).toBe("919215850349");
    expect(sanitizeGrnInvoicePartNumber("SIG-DRV-40W")).toBe("SIG-DRV-40W");
  });

  it("drops bare EAN and EOC barcode lengths from samples", () => {
    expect(sanitizeGrnInvoicePartNumber(SIGNIFY_SAMPLES.ean13)).toBeNull();
    expect(sanitizeGrnInvoicePartNumber(SIGNIFY_SAMPLES.eoc15)).toBeNull();
  });

  it("drops labelled EAN and EOC values", () => {
    expect(sanitizeGrnInvoicePartNumber("EAN 8721103157430")).toBeNull();
    expect(sanitizeGrnInvoicePartNumber("EOC: 872110315743000")).toBeNull();
  });

  it("picks part number when combined with EAN", () => {
    expect(
      sanitizeGrnInvoicePartNumber("919215850349 / EAN: 8721103157430")
    ).toBe("919215850349");
  });
});

describe("grnInvoiceMaterialDisplayDescription", () => {
  it("leaves product name without material code or EAN/EOC", () => {
    expect(
      grnInvoiceMaterialDisplayDescription(SIGNIFY_SAMPLES.materialBlock, "915006705002")
    ).toBe("Philips iluminAir beamer 1225mm GT WD");
  });
});