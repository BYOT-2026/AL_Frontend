import { describe, expect, it } from "vitest";

import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import {
  duplicateDocumentLineItemMessage,
  filterDocumentLineItemGroups,
  takenDocumentLineItemIds,
} from "@/lib/document-line-uniqueness";

const groups: ItemComboboxGroup[] = [
  {
    label: "Items",
    items: [
      { id: "item:panel", itemName: "Panel Light" },
      { id: "item:cob", itemName: "COB Light" },
    ],
  },
];

describe("document line uniqueness", () => {
  it("hides taken items and keeps the current row item", () => {
    const filtered = filterDocumentLineItemGroups(
      groups,
      takenDocumentLineItemIds(["item:panel"], ["item:cob"], "item:cob"),
      "item:cob"
    );
    expect(filtered[0]?.items.map((item) => item.id)).toEqual(["item:cob"]);
  });

  it("reports a duplicate item", () => {
    expect(
      duplicateDocumentLineItemMessage(
        ["item:panel", "item:cob", "item:panel"],
        "Each item can appear only once."
      )
    ).toBe("Each item can appear only once.");
    expect(
      duplicateDocumentLineItemMessage(
        ["item:panel", "item:cob"],
        "Each item can appear only once."
      )
    ).toBeNull();
  });
});
