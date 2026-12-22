import { describe, expect, it } from "vitest";

import {
  buildQuotationSplitPreviewTablesFromUiRows,
  flattenQuotationSplitPreviewGroups,
} from "@/features/quotation/model/quotation-split-preview";
import { createEmptyQuotationUiRow } from "@/features/quotation/model/quotation-ui-rows";

describe("buildQuotationSplitPreviewTablesFromUiRows", () => {
  it("uses the entered service quantity in previews and amounts", () => {
    const service = {
      ...createEmptyQuotationUiRow(),
      catalogItemKey: "item:550e8400-e29b-41d4-a716-446655440000",
      maintainStock: false,
      qty: "3",
      unitPrice: "500",
    };
    const { combined } = buildQuotationSplitPreviewTablesFromUiRows([service], {
      resolveItemLabel: () => "Installation",
      resolveUom: () => null,
      resolveAmount: (_row, qty) => qty === "3" ? "1500" : "500",
      formatPrice: (value) => value,
      resolveGstBreakdown: (_row, qty) => ({ gstRate: "18", gstValue: qty === "3" ? "270" : "90" }),
    });
    expect(combined[0]).toMatchObject({
      qtyDisplay: "3",
      amountDisplay: "1500",
      gstValueDisplay: "270",
    });
  });

  it("groups split child rows into stacked preview buckets", () => {
    const parent = createEmptyQuotationUiRow();
    parent.catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440000";
    parent.qty = "10";
    parent.unitPrice = "100";

    const child = createEmptyQuotationUiRow();
    child.isSplitChild = true;
    child.catalogItemKey = parent.catalogItemKey;
    child.splitName = "Kitchen";
    child.splitQty = "4";
    child.unitPrice = "100";

    const { combined, bySplit } = buildQuotationSplitPreviewTablesFromUiRows(
      [parent, child],
      {
        resolveItemLabel: () => "Lamp A",
        resolveUom: () => "Nos",
        resolveAmount: (_row, qty) => String(Number(qty) * 100),
        formatPrice: (value) => value,
      }
    );

    expect(combined).toHaveLength(1);
    expect(combined[0]?.qtyDisplay).toBe("10");
    expect(bySplit).toHaveLength(1);
    expect(bySplit[0]?.splitKey).toBe("Kitchen");
    expect(bySplit[0]?.lines[0]?.qtyDisplay).toBe("4");

    const flat = flattenQuotationSplitPreviewGroups(bySplit);
    expect(flat).toHaveLength(1);
    expect(flat[0]?.areaDisplay).toBe("Kitchen");
  });
});