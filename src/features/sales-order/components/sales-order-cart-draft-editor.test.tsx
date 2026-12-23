import { useState } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type { Item } from "@/features/item/model/item.types";
import {
  SalesOrderCartDraftEditor,
  type SalesOrderCartDraftRow,
} from "@/features/sales-order/components/sales-order-cart-draft-editor";

afterEach(() => {
  cleanup();
});

const serviceItem = {
  id: "itc",
  skuName: "ITC",
  typeOfSupply: "services",
  dlp: "200000.00",
} as Item;

function ServiceDraft() {
  const [rows, setRows] = useState<SalesOrderCartDraftRow[]>([
    { key: "row-1", itemId: "itc", orderedQty: "1", unitPrice: "" },
  ]);
  return (
    <SalesOrderCartDraftEditor
      rows={rows}
      itemGroups={[{ label: "Items", items: [{ id: "itc", itemName: "ITC" }] }]}
      itemsById={new Map([[serviceItem.id, serviceItem]])}
      onRowsChange={setRows}
    />
  );
}

describe("Sales order draft rows", () => {
  it("shows a dash for a service quantity instead of 1", () => {
    render(<ServiceDraft />);
    expect(
      screen.queryByRole("textbox", { name: "Ordered quantity row 1" })
    ).not.toBeInTheDocument();
    const row = screen.getByRole("row", { name: /ITC/ });
    const headers = screen.getAllByRole("columnheader");
    const cells = within(row).getAllByRole("cell");
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Ordered" }))
      ]
    ).toHaveTextContent("—");
  });
});
