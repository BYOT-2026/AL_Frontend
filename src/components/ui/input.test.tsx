import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Input } from "./input";

describe("Input", () => {
  it("updates value on type", async () => {
    const user = userEvent.setup();
    render(<Input aria-label="Name" defaultValue="" />);
    const input = screen.getByRole("textbox", { name: "Name" });
    await user.type(input, "Arkah");
    expect(input).toHaveValue("Arkah");
  });
});
