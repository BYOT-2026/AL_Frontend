import { describe, expect, it } from "vitest";

import { toCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import { createEmptyQuotationLine } from "@/features/quotation/model/quotation-form.schema";
import {
  quotationFormUsesMockCatalogKeys,
  quotationSubmitMasterDataMessage,
  quotationUiMockHighlightTargets,
} from "@/features/quotation/model/quotation-submit-master-data";
import { createEmptyQuotationUiRow } from "@/features/quotation/model/quotation-ui-rows";

const customerId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
const mockId = "bbbbbbbb-cccc-dddd-eeee-ffffffffffff";

describe("quotationSubmitMasterDataMessage", () => {
  it("is empty for customer party and item catalog keys", () => {
    const line = createEmptyQuotationLine();
    line.catalogItemKey = toCatalogItemKey("item", customerId);
    expect(
      quotationSubmitMasterDataMessage(`customer:${customerId}`, [line])
    ).toBe("");
  });

  it("highlights line rows that still use temp catalog keys", () => {
    const mockLine = createEmptyQuotationUiRow();
    mockLine.catalogItemKey = toCatalogItemKey("temp", mockId);

    const serviceLine = createEmptyQuotationUiRow();
    serviceLine.maintainStock = false;
    serviceLine.catalogItemKey = toCatalogItemKey("item", customerId);

    const targets = quotationUiMockHighlightTargets([mockLine, serviceLine]);
    expect(targets.lineItemRowIds.has(mockLine.id)).toBe(true);
    expect(targets.lineItemRowIds.has(serviceLine.id)).toBe(false);
  });

  it("flags mock temp keys on any line", () => {
    const line = createEmptyQuotationLine();
    line.maintainStock = false;
    line.catalogItemKey = toCatalogItemKey("temp", mockId);
    expect(quotationFormUsesMockCatalogKeys([line])).toBe(true);
    expect(
      quotationSubmitMasterDataMessage(`customer:${customerId}`, [line])
    ).toContain("mocks to items");
  });
});