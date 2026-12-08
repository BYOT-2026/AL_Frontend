import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

afterEach(() => {
  cleanup();
});

describe("Select", () => {
  it("opens and selects an option", async () => {
    const user = userEvent.setup();
    render(
      <Select defaultValue="crm">
        <SelectTrigger aria-label="Module">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="crm">CRM</SelectItem>
          <SelectItem value="sales">Sales</SelectItem>
          <SelectItem value="stock" disabled>
            Stock
          </SelectItem>
        </SelectContent>
      </Select>
    );

    await user.click(screen.getByRole("combobox", { name: "Module" }));
    await user.click(await screen.findByRole("option", { name: "Sales" }));
    expect(screen.getByRole("combobox", { name: "Module" })).toHaveTextContent(
      /sales/i
    );
  });

  it("exposes disabled options", async () => {
    const user = userEvent.setup();
    render(
      <Select defaultValue="crm">
        <SelectTrigger aria-label="Module">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="crm">CRM</SelectItem>
          <SelectItem value="stock" disabled>
            Stock
          </SelectItem>
        </SelectContent>
      </Select>
    );

    await user.click(screen.getByRole("combobox", { name: "Module" }));
    expect(
      await screen.findByRole("option", { name: "Stock" })
    ).toHaveAttribute("aria-disabled", "true");
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    render(
      <Select disabled defaultValue="crm">
        <SelectTrigger aria-label="Module">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="crm">CRM</SelectItem>
        </SelectContent>
      </Select>
    );
    const trigger = screen.getByRole("combobox", { name: "Module" });
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });
});
