import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SearchableSelect } from "./searchable-select";

afterEach(() => {
  cleanup();
});

const options = [
  { value: "panel", label: "LED Panel 18W" },
  { value: "cob", label: "COB Spotlight 12W" },
  { value: "track", label: "Track Light 20W" },
];

function Demo({
  initial = "",
  ...rest
}: { initial?: string } & Partial<
  React.ComponentProps<typeof SearchableSelect>
>) {
  const [value, setValue] = React.useState(initial);
  return (
    <SearchableSelect
      value={value}
      onValueChange={setValue}
      options={options}
      placeholder="Select item…"
      {...rest}
    />
  );
}

describe("SearchableSelect", () => {
  it("opens, filters, and selects an option", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <SearchableSelect
        value=""
        onValueChange={onValueChange}
        options={options}
        placeholder="Select item…"
      />
    );

    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("dialog");
    await user.type(screen.getByPlaceholderText("Search..."), "COB");
    await user.click(await screen.findByText("COB Spotlight 12W"));
    expect(onValueChange).toHaveBeenCalledWith("cob");
  });

  it("shows empty search results", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    await user.click(screen.getByRole("combobox"));
    await user.type(screen.getByPlaceholderText("Search..."), "zzzz");
    expect(await screen.findByText("No results found.")).toBeInTheDocument();
  });

  it("clears the value when allowDeselect and the active option is chosen again", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <SearchableSelect
        value="cob"
        onValueChange={onValueChange}
        options={options}
        allowDeselect
      />
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(
      await screen.findByRole("option", { name: /COB Spotlight 12W/i })
    );
    expect(onValueChange).toHaveBeenCalledWith("");
  });

  it("shows Clear selection when allowDeselect and a value is set", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <SearchableSelect
        value="cob"
        onValueChange={onValueChange}
        options={options}
        allowDeselect
      />
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByText("Clear selection"));
    expect(onValueChange).toHaveBeenCalledWith("");
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    render(<Demo disabled />);
    const trigger = screen.getByRole("combobox");
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("dismisses with Escape", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    const trigger = screen.getByRole("combobox");
    await user.click(trigger);
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
