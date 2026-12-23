import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { FacilityQuantityPopover } from "./facility-quantity-popover";

describe("facility quantity breakdown", () => {
  it("shows names of all locations and leaves quantities blank when there is no stock", async () => {
    const user = userEvent.setup();
    render(
      <FacilityQuantityPopover
        label="Available"
        value="20.000"
        tone="success"
        facilities={[
          { facility_id: "store", facility_name: "Store 1", qty: "20.000" },
        ]}
        directory={{
          status: "ready",
          locations: [
            { id: "store", name: "Store 1" },
            { id: "warehouse", name: "Central Depot" },
            { id: "other", name: "Store 2" },
          ],
        }}
      />
    );
    await user.click(screen.getByRole("button", { name: /Available: 20/ }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Store 1").parentElement).toHaveTextContent(
      "Store 120"
    );
    const depot = within(dialog).getByText("Central Depot");
    expect(depot.parentElement?.lastElementChild).toBeEmptyDOMElement();
    expect(
      within(dialog).getByText("Store 2").parentElement?.lastElementChild
    ).toBeEmptyDOMElement();
    expect(
      within(dialog).getByText("Total Available").parentElement
    ).toHaveTextContent("Total Available20");
  });
});
