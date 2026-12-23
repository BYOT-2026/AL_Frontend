import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { QuotationAvailableStockPopover } from "@/features/quotation/components/quotation-available-stock-popover";

describe("QuotationAvailableStockPopover", () => {
  it("lists facilities without icons and labels the column Facility", async () => {
    const user = userEvent.setup();
    render(
      <QuotationAvailableStockPopover
        totalDisplay="0 PCS"
        totalRaw="0"
        uom="PCS"
        facilities={[
          {
            facilityId: "store-1",
            facilityName: "Store 1",
            facilityKind: "store",
            onHand: "0",
          },
          {
            facilityId: "wh-1",
            facilityName: "Warehouse 1",
            facilityKind: "warehouse",
            onHand: "0",
          },
        ]}
      />
    );

    await user.click(screen.getByRole("button", { name: /Available stock/ }));
    const dialog = await screen.findByRole("dialog");

    expect(within(dialog).getByText("Facility")).toBeVisible();
    expect(within(dialog).queryByText("Location")).toBeNull();
    expect(within(dialog).getByText("Store 1")).toBeVisible();
    expect(within(dialog).getByText("Warehouse 1")).toBeVisible();
    expect(dialog.querySelector("svg")).toBeNull();
  });
});
