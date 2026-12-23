import { useState } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SalesOrderLinesTable } from "./sales-order-lines-table";
import type { SalesOrderCartDraftRow } from "./sales-order-cart-draft-editor";
import type { SalesOrderLine } from "@/features/sales-order/model/sales-order.types";
import type { SalesCartLine } from "@/features/sales-order/model/sales-cart";
import type { Item } from "@/features/item/model/item.types";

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
    expect(
      screen.getByRole("columnheader", { name: "Net Issued" })
    ).toBeInTheDocument();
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

  it("shows billed quantity without trailing decimals", () => {
    render(
      <SalesOrderLinesTable
        lines={[line]}
        cartLines={[{ ...cartLine, billed_qty: "0.000" }]}
        readOnly
      />
    );
    const row = screen.getByRole("row", { name: /Panel Light/ });
    const headers = screen.getAllByRole("columnheader");
    const cells = within(row).getAllByRole("cell");
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Billed" }))
      ]
    ).toHaveTextContent(/^0$/);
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

  it("restores ordered quantity to issued quantity when it is edited below issued", async () => {
    const user = userEvent.setup();
    const issuedLine = { ...line, orderedQty: "150", issuedQty: "100" };
    function IssuedCart() {
      const [quantity, setQuantity] = useState("150");
      return (
        <SalesOrderLinesTable
          lines={[issuedLine]}
          cartLines={[{ ...cartLine, ordered_qty: "150", issued_qty: "100" }]}
          readOnly={false}
          drafts={{
            line: { orderedQty: quantity, unitPrice: issuedLine.unitPrice },
          }}
          onLineChange={(_, patch) => setQuantity(patch.orderedQty ?? quantity)}
        />
      );
    }
    render(<IssuedCart />);
    const quantity = screen.getByRole("textbox", {
      name: "Quantity for Panel Light",
    });
    await user.clear(quantity);
    await user.type(quantity, "40");
    await user.tab();
    expect(quantity).toHaveValue("100");
  });

  it("shows returned quantity in the net issued breakdown", async () => {
    const user = userEvent.setup();
    render(
      <SalesOrderLinesTable
        lines={[{ ...line, issuedQty: "80" }]}
        cartLines={[
          {
            ...cartLine,
            issued_qty: "80",
            issued_facilities: [
              {
                facility_id: "store",
                facility_name: "Store 1",
                qty: "100",
              },
            ],
          },
        ]}
        returns={[
          {
            id: "ret-1",
            sales_order_id: "so-1",
            reference_id: "ref-1",
            final_order_id: null,
            return_number: "MR-1",
            kind: "material_return",
            status: "approved",
            return_date: "2026-12-22",
            remarks: null,
            created_at: "2026-12-22T00:00:00Z",
            decided_at: null,
            decided_by: null,
            decision_reason: null,
            approval_id: null,
            lines: [
              {
                id: "ret-line-1",
                item_id: "item",
                item_name: "Panel Light",
                uom: "PCS",
                facility_id: "store",
                facility_name: "Store 1",
                qty: "20",
                source_type: "dc_line",
                source_id: "slip-line-1",
                source_document_number: "DC-1",
              },
            ],
          },
        ]}
        facilityDirectory={{
          status: "ready",
          locations: [{ id: "store", name: "Store 1", kind: "store" }],
        }}
      />
    );
    expect(
      screen.getByRole("columnheader", { name: "Net Issued" })
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Net Issued: 80/ }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Issued Breakdown")).toBeVisible();
    expect(within(dialog).getByText("Ret")).toBeVisible();
    expect(within(dialog).getByText("Store 1")).toHaveClass(
      "whitespace-nowrap"
    );
    expect(within(dialog).getAllByText("20")).toHaveLength(2);
    expect(within(dialog).getByText("Total")).toBeVisible();
  });

  it("shows available and shortage for an unsaved new row from inventory", () => {
    render(
      <SalesOrderLinesTable
        lines={[]}
        readOnly={false}
        newRows={{
          rows: [
            {
              key: "row-1",
              itemId: "item-2",
              orderedQty: "4",
              unitPrice: "90.00",
            },
          ],
          itemGroups: [
            {
              label: "Items",
              items: [{ id: "item-2", itemName: "COB Light" }],
            },
          ],
          itemsById: new Map([
            [
              "item-2",
              {
                id: "item-2",
                skuName: "COB Light",
                typeOfSupply: "goods",
                dlp: "90.00",
              } as Item,
            ],
          ]),
          inventoryByItemId: new Map([
            [
              "item-2",
              {
                itemId: "item-2",
                skuCode: null,
                itemName: "COB Light",
                brand: null,
                uom: "Nos",
                status: "active",
                category: null,
                total: "1.5",
                facilities: [
                  {
                    facilityId: "store",
                    facilityName: "Store 1",
                    facilityKind: "store",
                    onHand: "1.5",
                  },
                ],
              },
            ],
          ]),
          onRowsChange: vi.fn(),
        }}
      />
    );
    const row = screen.getByRole("row", { name: /COB Light|Search items/ });
    const headers = screen.getAllByRole("columnheader");
    const cells = within(row).getAllByRole("cell");
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Shortage" }))
      ]
    ).toHaveTextContent(/^2\.5$/);
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Available" }))
      ]
    ).toHaveTextContent(/1\.5/);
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
    expect(
      screen.getByRole("textbox", { name: "Unit price for ITC" })
    ).not.toHaveClass("pr-0");
    expect(within(goodsRow).getByText("₹1,000.00")).toHaveClass("px-2.5");
    expect(within(goodsRow).getByText("₹1,000.00")).toHaveClass("w-28");
  });
});
