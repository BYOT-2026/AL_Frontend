import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import { QuotationItemsEditor } from "@/features/quotation/components/quotation-items-editor";
import { buildQuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import {
  createEmptyQuotationUiRow,
  type QuotationUiRow,
} from "@/features/quotation/model/quotation-ui-rows";

const catalogKey = "item:550e8400-e29b-41d4-a716-446655440000";
const itemGroups: ItemComboboxGroup[] = [
  {
    label: "Items",
    items: [{ id: catalogKey, itemName: "Installation", maintainStock: false }],
  },
];

function ServiceQuotationEditor() {
  const [rows, setRows] = React.useState<QuotationUiRow[]>([
    {
      ...createEmptyQuotationUiRow(),
      catalogItemKey: catalogKey,
      maintainStock: false,
      qty: "",
      unitPrice: "500",
    },
  ]);

  return (
    <QuotationItemsEditor
      rows={rows}
      onRowsChange={setRows}
      enableSplit={false}
      onEnableSplitChange={() => {}}
      enableGstBreakdown={false}
      terms=""
      onTermsChange={() => {}}
      itemComboboxGroups={itemGroups}
      catalogHints={buildQuotationCatalogHints([], [])}
    />
  );
}

describe("quotation service lines", () => {
  it("hides quantity for service lines and keeps unit price editable", () => {
    render(<ServiceQuotationEditor />);

    expect(
      screen.queryByRole("textbox", { name: "Quantity" })
    ).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Unit price" })).toHaveValue(
      "500"
    );
    expect(screen.getByText("500")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /tag accessories/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /available stock/i })
    ).not.toBeInTheDocument();
  });
});
