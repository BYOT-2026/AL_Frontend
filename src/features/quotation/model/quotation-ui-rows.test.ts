import { describe, expect, it } from "vitest";

import { toCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import { buildQuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import {
  createEmptyQuotationUiRow,
  quotationFormValuesToUiRows,
  quotationLineSplitBalanceForDisplay,
  quotationUiRowsAfterSplitDisabled,
  quotationRowsAfterTempMockConvertedToItem,
  quotationUiRowIsLastInSplitGroup,
  quotationUiRowTakenSplitNames,
  quotationUiRowIsLastParentLine,
  quotationUiRowIsLastTableRow,
  quotationUiRowsToFormValues,
} from "@/features/quotation/model/quotation-ui-rows";

describe("quotationUiRows mappers", () => {
  it("maps a blank row above a filled row for save validation", () => {
    const blank = createEmptyQuotationUiRow();
    const filled = {
      ...createEmptyQuotationUiRow(),
      catalogItemKey: "item:550e8400-e29b-41d4-a716-446655440000",
      qty: "2",
      unitPrice: "100",
    };
    const form = quotationUiRowsToFormValues({
      rows: [blank, filled],
      enableSplit: false,
      termsAndConditions: "",
    });
    expect(form.lines).toHaveLength(2);
    expect(form.lines[0]?.catalogItemKey).toBeUndefined();
    expect(form.lines[1]?.catalogItemKey).toBe(filled.catalogItemKey);
  });

  it("round-trips a stock line without splits", () => {
    const ui = [
      {
        ...createEmptyQuotationUiRow(),
        catalogItemKey: "item:550e8400-e29b-41d4-a716-446655440000",
        qty: "2",
        unitPrice: "100",
      },
    ];
    const form = quotationUiRowsToFormValues({
      rows: ui,
      enableSplit: false,
      termsAndConditions: "Net 30",
    });
    expect(form.lines).toHaveLength(1);
    expect(form.lines[0]?.qty).toBe("2");
    expect(quotationFormValuesToUiRows(form)).toEqual(ui);
  });

  it("folds continuation rows into splits", () => {
    const parentId = "parent-row";
    const splitId = "split-row";
    const catalogItemKey = "item:550e8400-e29b-41d4-a716-446655440001";
    const ui = [
      {
        ...createEmptyQuotationUiRow(),
        id: parentId,
        catalogItemKey,
        qty: "10",
        unitPrice: "50",
      },
      {
        ...createEmptyQuotationUiRow(),
        id: splitId,
        catalogItemKey,
        qty: "10",
        unitPrice: "50",
        splitName: "Kitchen",
        splitQty: "4",
        isSplitChild: true,
      },
    ];
    const form = quotationUiRowsToFormValues({
      rows: ui,
      enableSplit: true,
      termsAndConditions: "",
    });
    expect(form.lines).toHaveLength(1);
    expect(form.lines[0]?.splits).toHaveLength(1);
    expect(form.lines[0]?.splits[0]?.splitKey).toBe("Kitchen");
    expect(form.lines[0]?.splits[0]?.splitQty).toBe("4");
    expect(quotationFormValuesToUiRows(form).map((row) => row.id)).toEqual([
      parentId,
      splitId,
    ]);
  });

  it("removes split child rows when split is disabled", () => {
    const parent = {
      ...createEmptyQuotationUiRow(),
      id: "parent",
      catalogItemKey: "item:550e8400-e29b-41d4-a716-446655440002",
      qty: "10",
    };
    const child = {
      ...createEmptyQuotationUiRow(),
      id: "child",
      isSplitChild: true,
      catalogItemKey: parent.catalogItemKey,
      qty: "10",
      splitQty: "4",
    };
    expect(quotationUiRowsAfterSplitDisabled([parent, child])).toEqual([
      parent,
    ]);
  });

  it("computes split balance as parent qty minus split totals", () => {
    const ui = [
      {
        ...createEmptyQuotationUiRow(),
        catalogItemKey: "item:550e8400-e29b-41d4-a716-446655440001",
        qty: "10",
      },
      {
        ...createEmptyQuotationUiRow(),
        isSplitChild: true,
        splitQty: "1",
      },
    ];
    expect(quotationLineSplitBalanceForDisplay(ui, 0)).toEqual({
      display: "9",
      isNegative: false,
    });
  });
});

describe("quotationUiRowTakenSplitNames", () => {
  it("lists split names already used on the same item, except the current row", () => {
    const rows = [
      {
        ...createEmptyQuotationUiRow(),
        id: "parent",
        catalogItemKey: "item:550e8400-e29b-41d4-a716-446655440001",
        qty: "10",
      },
      {
        ...createEmptyQuotationUiRow(),
        id: "s1",
        isSplitChild: true,
        splitName: "Bedroom1",
        splitQty: "1",
      },
      {
        ...createEmptyQuotationUiRow(),
        id: "s2",
        isSplitChild: true,
        splitName: "Dining",
        splitQty: "1",
      },
      {
        ...createEmptyQuotationUiRow(),
        id: "s3",
        isSplitChild: true,
        splitName: "",
        splitQty: "1",
      },
    ];

    expect(quotationUiRowTakenSplitNames(rows, 3)).toEqual([
      "Bedroom1",
      "Dining",
    ]);
    expect(quotationUiRowTakenSplitNames(rows, 1)).toEqual(["Dining"]);
  });
});

describe("quotationUiRowIsLastInSplitGroup", () => {
  it("is on the parent when there are no split children", () => {
    const rows = [
      { ...createEmptyQuotationUiRow(), id: "p" },
      { ...createEmptyQuotationUiRow(), id: "other" },
    ];
    expect(quotationUiRowIsLastInSplitGroup(rows, 0)).toBe(true);
    expect(quotationUiRowIsLastInSplitGroup(rows, 1)).toBe(true);
  });

  it("is on the last split child, not the parent", () => {
    const rows = [
      { ...createEmptyQuotationUiRow(), id: "p" },
      { ...createEmptyQuotationUiRow(), id: "s1", isSplitChild: true },
      { ...createEmptyQuotationUiRow(), id: "s2", isSplitChild: true },
    ];
    expect(quotationUiRowIsLastInSplitGroup(rows, 0)).toBe(false);
    expect(quotationUiRowIsLastInSplitGroup(rows, 1)).toBe(false);
    expect(quotationUiRowIsLastInSplitGroup(rows, 2)).toBe(true);
  });
});

describe("quotationUiRowIsLastTableRow", () => {
  it("is only true for the final row index", () => {
    const rows = [
      createEmptyQuotationUiRow(),
      { ...createEmptyQuotationUiRow(), isSplitChild: true },
    ];
    expect(quotationUiRowIsLastTableRow(rows, 0)).toBe(false);
    expect(quotationUiRowIsLastTableRow(rows, 1)).toBe(true);
  });
});

describe("quotationUiRowIsLastParentLine", () => {
  it("is true on the only parent row even when split children follow", () => {
    const rows = [
      { ...createEmptyQuotationUiRow(), id: "p" },
      { ...createEmptyQuotationUiRow(), id: "s", isSplitChild: true },
    ];
    expect(quotationUiRowIsLastParentLine(rows, 0)).toBe(true);
    expect(quotationUiRowIsLastParentLine(rows, 1)).toBe(false);
  });

  it("is only on the final parent when multiple items exist", () => {
    const rows = [
      { ...createEmptyQuotationUiRow(), id: "a" },
      { ...createEmptyQuotationUiRow(), id: "b" },
    ];
    expect(quotationUiRowIsLastParentLine(rows, 0)).toBe(false);
    expect(quotationUiRowIsLastParentLine(rows, 1)).toBe(true);
  });
});

describe("quotationRowsAfterTempMockConvertedToItem", () => {
  const tempId = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";
  const itemId = "11111111-2222-4333-8444-555555555555";
  const tempKey = toCatalogItemKey("temp", tempId);
  const itemKey = toCatalogItemKey("item", itemId);
  const hints = buildQuotationCatalogHints([], []);
  const groups = [] as const;

  it("rewrites the line catalog key after mock conversion", () => {
    const rows = [
      {
        ...createEmptyQuotationUiRow(),
        id: "line",
        catalogItemKey: tempKey,
      },
    ];
    const next = quotationRowsAfterTempMockConvertedToItem(
      rows,
      tempId,
      itemKey,
      groups,
      hints
    );
    expect(next[0]?.catalogItemKey).toBe(itemKey);
  });
});
