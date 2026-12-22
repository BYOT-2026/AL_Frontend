import { useState } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SalesOrderLinesTable } from "./sales-order-lines-table";
import type { SalesOrderCartDraftRow } from "./sales-order-cart-draft-editor";
import type { SalesOrderLine } from "@/features/sales-order/model/sales-order.types";
import type { SalesCartLine } from "@/features/sales-order/model/sales-cart";

afterEach(() => {
  cleanup();
});

const line: SalesOrderLine = {
  id: "line",
  lineNo: 1,
  itemId: "item",
  itemName: "Panel Light",
  skuCode: null,
  orderedQty: "300",
  issuedQty: "0",
  unitPrice: "1000.00",
  lineTotal: "300000.00",
  supplyTypeSnapshot: "goods",
  uom: "PCS",
  taxRate: null,
};
const cartLine: SalesCartLine = {
  id: "line",
  line_no: 1,
  item_id: "item",
  item_name: "Panel Light",
  sku_code: null,
  ordered_qty: "300",
  issued_qty: "0",
  unit_price: "1000.00",
  line_total: "300000.00",
  supply_type_snapshot: "goods",
  uom: "PCS",
  available_stock: "200",
  available_facilities: [],
  shortage_qty: "100",
  pending_qty: "300",
  billed_qty: "0",
  billed_service_amount: "0.00",
  remaining_service_amount: "0.00",
  issued_facilities: [],
};

function EditableCart() {
  const [quantity, setQuantity] = useState("300");
  const [rows, setRows] = useState<SalesOrderCartDraftRow[]>([]);
  return (
    <SalesOrderLinesTable
      lines={[line]}
      cartLines={[cartLine]}
      readOnly={false}
      newRows={{
        rows,
        onRowsChange: setRows,
        itemGroups: [
          {
            label: "Items",
            items: [
              { id: "item", itemName: "Panel Light" },
              { id: "item-2", itemName: "COB Light" },
            ],
          },
        ],
        itemsById: new Map(),
      }}
      drafts={{ line: { orderedQty: quantity, unitPrice: line.unitPrice } }}
      onLineChange={(_, patch) => setQuantity(patch.orderedQty ?? quantity)}
      onToggleRemove={vi.fn()}
    />
  );
}

describe("Sales Cart line editing", () => {
  it("updates shortage on typing and adds and removes a row within the cart table", async () => {
    const user = userEvent.setup();
    render(<EditableCart />);
    expect(
      screen.queryByRole("columnheader", { name: "Row number" })
    ).not.toBeInTheDocument();
    expect(screen.getByText("100")).toBeInTheDocument();
    const quantity = screen.getByRole("textbox", {
      name: "Quantity for Panel Light",
    });
    await user.clear(quantity);
    await user.type(quantity, "450");
    const row = screen.getByRole("row", { name: /Panel Light/ });
    const headers = screen.getAllByRole("columnheader");
    const cells = within(row).getAllByRole("cell");
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Shortage" }))
      ]
    ).toHaveTextContent(/^250$/);
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Pending" }))
      ]
    ).toHaveTextContent(/^450$/);
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Amount" }))
      ]
    ).toHaveTextContent(/₹4,50,000\.00/);
    expect(within(row).queryByText("Est.")).not.toBeInTheDocument();
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Price" }))
      ]
    ).toHaveClass("text-right");
    await user.click(screen.getByRole("button", { name: "Add line" }));
    expect(
      screen.getByRole("button", { name: "Remove new line 1" })
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Remove new line 1" }));
    expect(
      screen.queryByRole("button", { name: "Remove new line 1" })
    ).not.toBeInTheDocument();
  });

  it("hides an item that is already on the sales order from a new line", async () => {
    const user = userEvent.setup();
    render(<EditableCart />);
    await user.click(screen.getByRole("button", { name: "Add line" }));
    await user.click(screen.getByPlaceholderText("Search items..."));
    expect(
      screen.queryByRole("option", { name: /Panel Light/ })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: /COB Light/ })
    ).toBeInTheDocument();
  });

  it("keeps an editable service price in the right-aligned Price column", () => {
    const serviceLine: SalesOrderLine = {
      ...line,
      id: "service",
      itemName: "ITC",
      supplyTypeSnapshot: "services",
      orderedQty: "1",
      unitPrice: "200000.00",
      lineTotal: "200000.00",
    };
    render(
      <SalesOrderLinesTable
        lines={[line, serviceLine]}
        readOnly={false}
        drafts={{
          line: { orderedQty: "300", unitPrice: line.unitPrice },
          service: { orderedQty: "1", unitPrice: "200000.00" },
        }}
        onLineChange={vi.fn()}
      />
    );
    const priceHeader = screen.getByRole("columnheader", { name: "Price" });
    const headers = screen.getAllByRole("columnheader");
    const priceIndex = headers.indexOf(priceHeader);
    const goodsRow = screen.getByRole("row", { name: /Panel Light/ });
    const serviceRow = screen.getByRole("row", { name: /ITC/ });
    expect(within(goodsRow).getAllByRole("cell")[priceIndex]).toHaveClass(
      "text-right"
    );
    expect(within(serviceRow).getAllByRole("cell")[priceIndex]).toHaveClass(
      "text-right"
    );
    expect(
      screen.getByRole("textbox", { name: "Unit price for ITC" })
    ).toHaveClass("text-right");
    expect(within(goodsRow).getByText("₹1,000.00")).toBeInTheDocument();
  });
});
