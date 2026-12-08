import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { SearchableSelect } from "@/components/ui/searchable-select";

const options = [
  { value: "panel", label: "LED Panel 18W" },
  { value: "cob", label: "COB Spotlight 12W" },
  { value: "track", label: "Track Light 20W" },
];

const groups = [
  {
    label: "Stocked",
    options: [
      { value: "panel", label: "LED Panel 18W" },
      { value: "cob", label: "COB Spotlight 12W" },
    ],
  },
  {
    label: "Non-stock",
    options: [{ value: "svc", label: "Installation service" }],
  },
];

function Demo(
  props: Partial<React.ComponentProps<typeof SearchableSelect>> & {
    initial?: string;
  }
) {
  const { initial = "", ...rest } = props;
  const [value, setValue] = React.useState(initial);
  return (
    <div className="max-w-sm">
      <SearchableSelect
        value={value}
        onValueChange={setValue}
        options={options}
        placeholder="Select item…"
        aria-label="Item"
        {...rest}
      />
    </div>
  );
}

const meta = {
  title: "Composites/SearchableSelect",
  render: () => <Demo />,
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Demo />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("combobox"));
    await userEvent.click(await canvas.findByText("LED Panel 18W"));
    await expect(canvas.getByRole("combobox")).toHaveTextContent(
      "LED Panel 18W"
    );
  },
};

export const Selected: Story = {
  render: () => <Demo initial="cob" />,
};

export const EmptyOptions: Story = {
  render: () => <Demo options={[]} noOptionsText="No catalogue items." />,
};

export const Grouped: Story = {
  render: () => {
    const [value, setValue] = React.useState("");
    return (
      <div className="max-w-sm">
        <SearchableSelect
          value={value}
          onValueChange={setValue}
          groups={groups}
          placeholder="Select item…"
          aria-label="Item"
        />
      </div>
    );
  },
};

export const WithFooterAction: Story = {
  render: () => {
    const [value, setValue] = React.useState("");
    return (
      <div className="max-w-sm">
        <SearchableSelect
          value={value}
          onValueChange={setValue}
          options={options}
          aria-label="Item"
          footerAction={{ label: "Create item", onSelect: fn() }}
        />
      </div>
    );
  },
};

export const LongLabels: Story = {
  render: () => (
    <Demo
      options={[
        {
          value: "long",
          label:
            "Commercial LED track light package with spare drivers and mounting kits",
        },
      ]}
    />
  ),
};

export const Invalid: Story = {
  render: () => <Demo aria-invalid />,
};
