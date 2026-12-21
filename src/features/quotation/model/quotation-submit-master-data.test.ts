import { describe, expect, it } from "vitest";

import { toCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import {
  createEmptyQuotationLine,
  createEmptyQuotationServiceItem,
} from "@/features/quotation/model/quotation-form.schema";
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

  it("maps UI rows for line-item vs accessory mock highlights", () => {
    const mockLine = createEmptyQuotationUiRow();
    mockLine.catalogItemKey = toCatalogItemKey("temp", mockId);

    const serviceLine = createEmptyQuotationUiRow();
    serviceLine.maintainStock = false;
    serviceLine.catalogItemKey = toCatalogItemKey("item", customerId);
    serviceLine.serviceItems = [
      {
        clientKey: "accessory-1",
        catalogItemKey: toCatalogItemKey("temp", mockId),
        qty: "1",
      },
    ];

    const targets = quotationUiMockHighlightTargets([mockLine, serviceLine]);
    expect(targets.lineItemRowIds.has(mockLine.id)).toBe(true);
    expect(targets.accessoryRowIds.has(serviceLine.id)).toBe(true);
  });

  it("flags accessory mocks on service lines", () => {
    const line = createEmptyQuotationLine();
    line.maintainStock = false;
    line.catalogItemKey = toCatalogItemKey("item", customerId);
    const accessory = createEmptyQuotationServiceItem();
    accessory.catalogItemKey = toCatalogItemKey("temp", mockId);
    line.serviceItems = [accessory];
    expect(quotationFormUsesMockCatalogKeys([line])).toBe(true);
    expect(
      quotationSubmitMasterDataMessage(`customer:${customerId}`, [line])
    ).toContain("mocks to items");
  });
});