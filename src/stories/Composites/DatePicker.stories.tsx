import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { DatePicker } from "@/components/ui/date-picker";

function ControlledDatePicker({
  initial,
  disabled,
  onChange = fn(),
  placeholder,
}: {
  initial?: Date;
  disabled?: boolean;
  onChange?: (d: Date | undefined) => void;
  placeholder?: string;
}) {
  const [date, setDate] = React.useState<Date | undefined>(initial);
  return (
    <div className="max-w-xs">
      <DatePicker
        date={date}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(next) => {
          setDate(next);
          onChange(next);
        }}
      />
    </div>
  );
}

const meta = {
  title: "Composites/DatePicker",
  component: DatePicker,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: `
Canonical date field extracted from V8 sales-record \`DateCellPicker\`.

**When to use:** picking a single calendar date in forms and tables.

**When not to use:** date ranges or time-of-day — compose Calendar directly.

**Accessibility:** trigger name comes from the visible date/placeholder; the popover dialog is named via a visually hidden \`PopoverTitle\` (\`calendarLabel\`, default "Choose date"). DayPicker's MonthGrid is a \`<table role="grid">\` (query \`role="grid"\`).
        `,
      },
    },
    a11y: { test: "error" },
  },
  argTypes: {
    disabled: { control: "boolean" },
    placeholder: { control: "text" },
    calendarLabel: { control: "text" },
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <ControlledDatePicker initial={new Date(2026, 2, 15)} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button"));
    const dialog = await canvas.findByRole("dialog", { name: "Choose date" });
    await expect(dialog).toBeInTheDocument();
    // DayPicker MonthGrid: <table role="grid"> → accessible role is "grid".
    await expect(within(dialog).getByRole("grid")).toBeInTheDocument();
  },
};

export const Empty: Story = {
  render: () => <ControlledDatePicker placeholder="Pick a transaction date" />,
};

export const Disabled: Story = {
  render: () => (
    <ControlledDatePicker initial={new Date(2026, 2, 15)} disabled />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button")).toBeDisabled();
  },
};

export const Selection: Story = {
  render: () => (
    <ControlledDatePicker initial={new Date(2026, 2, 15)} onChange={fn()} />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button"));
    const dialog = await canvas.findByRole("dialog", { name: "Choose date" });
    await userEvent.click(
      within(dialog).getByRole("button", { name: /March 16th, 2026/i })
    );
    await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
  },
};

export const Narrow: Story = {
  render: () => (
    <div className="w-40">
      <ControlledDatePicker initial={new Date(2026, 2, 15)} />
    </div>
  ),
};
