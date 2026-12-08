import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Boxes, LayoutDashboard, ShoppingCart } from "lucide-react";
import { NavigationMenu } from "@/components/layouts/navigation-menu";

const items = [
  { id: "crm", label: "CRM", icon: LayoutDashboard },
  { id: "sales", label: "Sales", icon: ShoppingCart },
  { id: "stock", label: "Stock", icon: Boxes },
];

const meta = {
  title: "Layouts/NavigationMenu",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Configurable icon rail. Consumers pass items and selection; no router coupling.",
      },
    },
    a11y: { test: "error" },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [activeId, setActiveId] = React.useState("crm");
    return (
      <div className="bg-sidebar w-16 rounded-xl border p-1">
        <NavigationMenu
          items={items}
          activeId={activeId}
          onSelect={setActiveId}
        />
      </div>
    );
  },
};

export const Selected: Story = {
  render: () => (
    <div className="bg-sidebar w-16 rounded-xl border p-1">
      <NavigationMenu items={items} activeId="sales" onSelect={() => {}} />
    </div>
  ),
};
