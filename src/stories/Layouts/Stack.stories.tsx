import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Stack } from "@/components/layouts/page";

const meta = {
  title: "Layouts/Stack",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Vertical stack with configurable gap utility class.",
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Stack className="max-w-sm">
      <div className="rounded-md border p-2 text-sm">One</div>
      <div className="rounded-md border p-2 text-sm">Two</div>
      <div className="rounded-md border p-2 text-sm">Three</div>
    </Stack>
  ),
};
