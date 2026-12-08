import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { StatusBadge } from "@/components/ui/status-badge";
import type { StatusTone } from "@/lib/status-styles";

const tones: StatusTone[] = [
  "danger",
  "info",
  "purple",
  "success",
  "successAlt",
  "warning",
  "muted",
  "indigo",
  "partial",
];

const meta = {
  title: "Data Display/StatusBadge",
  component: StatusBadge,
  args: { status: "Partial" },
  argTypes: {
    tone: { control: "select", options: tones },
  },
} satisfies Meta<typeof StatusBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Compact: Story = { args: { compact: true, status: "Submitted" } };
export const AllTones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {tones.map((tone) => (
        <StatusBadge key={tone} status={tone} tone={tone} />
      ))}
    </div>
  ),
};
export const LongLabel: Story = {
  args: { status: "Partially allocated across warehouses" },
  render: (args) => (
    <div className="max-w-[10rem]">
      <StatusBadge {...args} />
    </div>
  ),
};
