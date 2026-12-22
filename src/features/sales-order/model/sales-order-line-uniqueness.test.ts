import { describe, expect, it } from "vitest";

import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import {
  filterSalesOrderItemGroups,
  salesOrderDuplicateItemMessage,
  salesOrderTakenItemIds,
} from "@/features/sales-order/model/sales-order-line-uniqueness";

const groups: ItemComboboxGroup[] = [
  {
    label: "Items",
    items: [
      { id: "panel", itemName: "Panel Light" },
      { id: "cob", itemName: "COB Light" },
    ],
  },
];

describe("sales order line uniqueness", () => {
  it("treats existing lines and other draft rows as taken", () => {
    expect(
      [...salesOrderTakenItemIds(["panel"], ["cob", ""], "cob")].sort()
    ).toEqual(["panel"]);
  });

  it("hides taken items from the picker and keeps the current row item", () => {
    const filtered = filterSalesOrderItemGroups(
      groups,
      salesOrderTakenItemIds(["panel"], ["cob"], "cob"),
      "cob"
    );
    expect(filtered[0]?.items.map((item) => item.id)).toEqual(["cob"]);
  });

  it("reports a duplicate item", () => {
    expect(salesOrderDuplicateItemMessage(["panel", "cob", "panel"])).toBe(
      "Each item can appear only once on a sales order."
    );
    expect(salesOrderDuplicateItemMessage(["panel", "cob"])).toBeNull();
  });
});
