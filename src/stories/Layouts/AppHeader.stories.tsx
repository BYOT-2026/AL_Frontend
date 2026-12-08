import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { AppHeader, AppWordmark } from "@/components/layouts/app-header";
import { Button } from "@/components/ui/button";

const meta = {
  title: "Layouts/AppHeader",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Top application chrome with brand, title, and actions slots. Use inside AppShell. Do not hardcode ERP routes.",
      },
    },
    a11y: { test: "error" },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="overflow-hidden rounded-xl border">
      <AppHeader
        brand={<AppWordmark />}
        title="CRM / Leads"
        actions={<Button size="sm">New</Button>}
      />
    </div>
  ),
};

export const LongTitle: Story = {
  render: () => (
    <div className="overflow-hidden rounded-xl border">
      <AppHeader
        brand={<AppWordmark />}
        title="Sales / Quotations / Commercial track light package review"
        actions={<Button size="sm">Export</Button>}
      />
    </div>
  ),
};
