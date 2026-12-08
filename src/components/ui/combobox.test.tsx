import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "./combobox";

afterEach(() => {
  cleanup();
});

const items = ["LED Panel 18W", "COB Spotlight 12W", "Track Light 20W"];

describe("Combobox", () => {
  it("filters and selects an option", async () => {
    const user = userEvent.setup();
    render(
      <Combobox items={items}>
        <ComboboxInput placeholder="Search products…" aria-label="Product" />
        <ComboboxContent>
          <ComboboxEmpty>No products found.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );

    const input = screen.getByRole("combobox", { name: "Product" });
    await user.click(input);
    await user.type(input, "Track");
    await user.click(await screen.findByText("Track Light 20W"));
    expect(input).toHaveValue("Track Light 20W");
  });

  it("shows empty state when filter matches nothing", async () => {
    const user = userEvent.setup();
    render(
      <Combobox items={items}>
        <ComboboxInput placeholder="Search products…" aria-label="Product" />
        <ComboboxContent>
          <ComboboxEmpty>No products found.</ComboboxEmpty>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );

    const input = screen.getByRole("combobox", { name: "Product" });
    await user.click(input);
    await user.type(input, "zzzz");
    expect(await screen.findByText("No products found.")).toBeInTheDocument();
  });

  it("dismisses the list with Escape", async () => {
    const user = userEvent.setup();
    render(
      <Combobox items={items}>
        <ComboboxInput placeholder="Search products…" aria-label="Product" />
        <ComboboxContent>
          <ComboboxList>
            {(item) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );

    const input = screen.getByRole("combobox", { name: "Product" });
    await user.click(input);
    await screen.findByText("LED Panel 18W");
    await user.keyboard("{Escape}");
    expect(screen.queryByText("LED Panel 18W")).not.toBeInTheDocument();
  });
});
