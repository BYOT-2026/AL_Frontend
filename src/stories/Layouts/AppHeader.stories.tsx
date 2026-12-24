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

export const NestedDocumentActions: Story = {
  render: () => (
    <div className="overflow-hidden rounded-xl border">
      <AppHeader
        brand={<AppWordmark>Arkah</AppWordmark>}
        title="Selling / Final Order / FO-26-27-001"
        actions={
          <div className="flex w-full min-w-0 flex-wrap justify-end gap-2 md:w-auto">
            <Button type="button" variant="outline" size="sm">
              Back
            </Button>
            <Button type="button" variant="outline" size="sm">
              Actions
            </Button>
            <Button type="button" variant="outline" size="sm">
              Save
            </Button>
            <Button type="button" variant="saveSubmit" size="sm">
              Submit
            </Button>
          </div>
        }
      />
    </div>
  ),
};
