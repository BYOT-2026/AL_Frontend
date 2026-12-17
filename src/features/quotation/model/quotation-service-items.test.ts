import { describe, expect, it } from "vitest";

import {
  toggleQuotationServiceItemCatalogKey,
  updateQuotationServiceItemQty,
} from "@/features/quotation/model/quotation-service-items";

describe("quotation service item helpers", () => {
  it("toggles catalog keys and preserves qty on re-select", () => {
    const key = "item:550e8400-e29b-41d4-a716-446655440000";
    const withRow = toggleQuotationServiceItemCatalogKey([], key);
    expect(withRow).toHaveLength(1);
    expect(withRow[0]?.qty).toBe("1");

    const updated = updateQuotationServiceItemQty(
      withRow,
      withRow[0]!.clientKey,
      "4"
    );
    const toggledOff = toggleQuotationServiceItemCatalogKey(updated, key);
    expect(toggledOff).toHaveLength(0);

    const toggledOn = toggleQuotationServiceItemCatalogKey(toggledOff, key);
    expect(toggledOn).toHaveLength(1);
    expect(toggledOn[0]?.qty).toBe("1");
  });
});