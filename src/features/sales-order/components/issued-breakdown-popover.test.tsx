import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { IssuedBreakdownPopover } from "./issued-breakdown-popover";

describe("issued breakdown popover", () => {
  it("shows out, returned and net for each facility", async () => {
    const user = userEvent.setup();
    render(
      <IssuedBreakdownPopover
        value="80"
        returnsReady
        breakdown={{
          rows: [
            {
              id: "store",
              name: "Warehouse 1",
              kind: "store",
              out: "100",
              returned: "20",
              net: "80",
            },
          ],
          out: "100",
          returned: "20",
          net: "80",
        }}
      />
    );
    await user.click(screen.getByRole("button", { name: /Net Issued: 80/ }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Issued Breakdown")).toBeVisible();
    expect(within(dialog).getByText("Facility")).toBeVisible();
    expect(dialog.querySelector(".lucide-store")).toBeNull();
    expect(dialog.querySelector(".lucide-warehouse")).toBeNull();
    expect(within(dialog).getByText("Ret")).toBeVisible();
    const facilityName = within(dialog).getByText("Warehouse 1");
    expect(facilityName).toHaveClass("whitespace-nowrap");
    expect(within(dialog).getByText("Out")).toBeVisible();
    expect(within(dialog).getAllByText("20")).toHaveLength(2);
    expect(within(dialog).getAllByText("80")).toHaveLength(2);
    expect(within(dialog).getByText("Total")).toBeVisible();
  });
});
