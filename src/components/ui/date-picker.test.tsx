import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";

import { DatePicker } from "./date-picker";

afterEach(() => {
  cleanup();
});

const initial = new Date(2026, 2, 15); // 15 Mar 2026 local

describe("DatePicker", () => {
  it("opens a named dialog; DayPicker exposes role=grid on MonthGrid", async () => {
    const user = userEvent.setup();
    render(<DatePicker date={initial} />);

    await user.click(screen.getByRole("button"));

    const dialog = await screen.findByRole("dialog", { name: "Choose date" });
    expect(dialog).toBeInTheDocument();
    // react-day-picker MonthGrid is a <table role="grid"> — accessible role is grid.
    expect(within(dialog).getByRole("grid")).toBeInTheDocument();
  });

  it("selects a date and calls onChange", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker date={initial} onChange={onChange} />);

    await user.click(screen.getByRole("button"));
    const dialog = await screen.findByRole("dialog", { name: "Choose date" });
    // Pick a different day — clicking the already-selected day clears single mode.
    await user.click(
      within(dialog).getByRole("button", {
        name: /March 16th, 2026/i,
      })
    );

    expect(onChange).toHaveBeenCalled();
    const next = onChange.mock.calls[0]?.[0] as Date | undefined;
    expect(next).toBeInstanceOf(Date);
    expect(next?.getFullYear()).toBe(2026);
    expect(next?.getMonth()).toBe(2);
    expect(next?.getDate()).toBe(16);
  });

  it("closes on Escape and restores focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<DatePicker date={initial} />);
    const trigger = screen.getByRole("button");
    await user.click(trigger);
    await screen.findByRole("dialog", { name: "Choose date" });
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    render(<DatePicker date={initial} disabled />);
    const trigger = screen.getByRole("button");
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("has no critical axe violations when open", async () => {
    const user = userEvent.setup();
    const { container } = render(<DatePicker date={initial} />);
    await user.click(screen.getByRole("button"));
    await screen.findByRole("dialog", { name: "Choose date" });
    expect(await axe(container)).toHaveNoViolations();
  });
});
