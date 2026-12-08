import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { Textarea } from "@/components/ui/textarea";

const meta = {
  title: "Primitives/Textarea",
  component: Textarea,
  args: { placeholder: "Notes", "aria-label": "Notes", rows: 4 },
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Disabled: Story = { args: { disabled: true } };
export const Invalid: Story = { args: { "aria-invalid": true } };
export const LongContent: Story = {
  args: {
    defaultValue:
      "Customer requested warmer CCT options for the lobby, matching the existing Arkah track lights. Follow up after site survey with revised DLP and lead time.",
  },
};
