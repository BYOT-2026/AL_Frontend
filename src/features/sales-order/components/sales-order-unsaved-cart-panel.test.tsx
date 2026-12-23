import { useState } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import type { Item } from "@/features/item/model/item.types";
import { SalesOrderUnsavedCartPanel } from "@/features/sales-order/components/sales-order-unsaved-cart-panel";
import type { SalesOrderCartDraftRow } from "@/features/sales-order/components/sales-order-cart-draft-editor";

afterEach(() => {
  cleanup();
});

const panelItem = {
  id: "item-1",
  skuName: "LED Panel 18W",
  typeOfSupply: "goods",
  dlp: "90.00",
} as Item;

const inventory: InventoryItem = {
  itemId: "item-1",
  skuCode: "ARK-18W",
  itemName: "LED Panel 18W",
  brand: null,
  uom: "Nos",
  status: "active",
  category: null,
  total: "1.500",
  facilities: [
    {
      facilityId: "store",
      facilityName: "Store 1",
      facilityKind: "store",
      onHand: "1.500",
    },
  ],
};

function UnsavedCart() {
  const [rows, setRows] = useState<SalesOrderCartDraftRow[]>([
    {
      key: "row-1",
      itemId: "item-1",
      orderedQty: "4",
      unitPrice: "90.00",
    },
  ]);
  return (
    <SalesOrderUnsavedCartPanel
      rows={rows}
      itemGroups={[
        {
          label: "Items",
          items: [{ id: "item-1", itemName: "LED Panel 18W" }],
        },
      ]}
      itemsById={new Map([[panelItem.id, panelItem]])}
      inventoryByItemId={new Map([[inventory.itemId, inventory]])}
      onRowsChange={setRows}
    />
  );
}

describe("Unsaved sales order cart", () => {
  it("matches a saved draft cart with stock columns and disabled slips", async () => {
    const user = userEvent.setup();
    render(<UnsavedCart />);
    expect(screen.getByLabelText("Sales Cart summary")).toBeVisible();
    expect(screen.getAllByText("₹360.00").length).toBeGreaterThan(0);
    expect(
      screen.getByRole("heading", { name: "Unissued and Unbilled" })
    ).toBeVisible();
    expect(
      screen.getByText("Confirm the Sales Order before creating slips.")
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Create Regular Slip" })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Create DC Slip" })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Create Sample Slip" })
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Review Billing" })
    ).toBeDisabled();
    expect(screen.getByText("No unbilled slips on this page.")).toBeVisible();
    expect(screen.getByText("No billed slips on this page.")).toBeVisible();
    expect(
      screen.getByRole("columnheader", { name: "Available" })
    ).toBeInTheDocument();
    const row = screen.getByRole("row", { name: /LED Panel 18W|Search items/ });
    const headers = screen.getAllByRole("columnheader");
    const cells = within(row).getAllByRole("cell");
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Shortage" }))
      ]
    ).toHaveTextContent(/^2\.5$/);
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Pending" }))
      ]
    ).toHaveTextContent(/^4$/);
    expect(
      cells[
        headers.indexOf(
          screen.getByRole("columnheader", { name: "Net Issued" })
        )
      ]
    ).toHaveTextContent(/^0$/);
    expect(
      cells[
        headers.indexOf(screen.getByRole("columnheader", { name: "Billed" }))
      ]
    ).toHaveTextContent(/^0$/);
    await user.click(screen.getByRole("button", { name: /Available: 1\.5/ }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Store 1")).toBeVisible();
  });
});
