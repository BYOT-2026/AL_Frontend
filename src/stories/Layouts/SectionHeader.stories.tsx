import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SectionHeader } from "@/components/layouts/page";

const meta = {
  title: "Layouts/SectionHeader",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Secondary section heading within a page body.",
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <SectionHeader title="Categories" description="Stock groupings." />
  ),
};
