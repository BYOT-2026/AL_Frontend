import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { PageHeader } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";

const meta = {
  title: "Layouts/PageHeader",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Title, optional description, and action cluster for a page.",
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <PageHeader title="Leads" description="Pipeline overview." />,
};

export const WithActions: Story = {
  render: () => (
    <PageHeader
      title="Purchase queue"
      description="Pending allocation."
      actions={<Button size="sm">Allocate</Button>}
    />
  ),
};
