import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Calendar } from "@/components/ui/calendar";

const meta = {
  title: "Composites/Calendar",
  component: Calendar,
  argTypes: {
    mode: { control: "select", options: ["single", "multiple", "range"] },
  },
} satisfies Meta<typeof Calendar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { mode: "single", selected: new Date("2026-03-15") },
};

export const TodayHighlighted: Story = {
  args: { mode: "single", selected: new Date() },
};

export const DisabledDays: Story = {
  args: {
    mode: "single",
    selected: new Date("2026-03-15"),
    disabled: [
      { before: new Date("2026-03-10") },
      { after: new Date("2026-03-20") },
    ],
  },
};
