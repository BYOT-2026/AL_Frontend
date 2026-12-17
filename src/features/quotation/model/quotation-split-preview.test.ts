import { describe, expect, it } from "vitest";

import {
  buildQuotationSplitPreviewTablesFromUiRows,
  flattenQuotationSplitPreviewGroups,
} from "@/features/quotation/model/quotation-split-preview";
import { createEmptyQuotationUiRow } from "@/features/quotation/model/quotation-ui-rows";

describe("buildQuotationSplitPreviewTablesFromUiRows", () => {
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