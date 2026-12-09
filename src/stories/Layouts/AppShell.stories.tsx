import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Boxes, LayoutDashboard, ShoppingCart } from "lucide-react";

import { ThemeBackground } from "@/components/branding/theme-background";
import { AppHeader, AppWordmark } from "@/components/layouts/app-header";
import { AppShell } from "@/components/layouts/app-shell";
import { AppSidebar } from "@/components/layouts/app-sidebar";
import { NavigationMenu } from "@/components/layouts/navigation-menu";
import {
  ContentArea,
  PageContainer,
  PageHeader,
} from "@/components/layouts/page";
import { Button } from "@/components/ui/button";

const items = [
  { id: "crm", label: "CRM", icon: LayoutDashboard },
  { id: "sales", label: "Sales", icon: ShoppingCart },
  { id: "stock", label: "Stock", icon: Boxes },
];

function Demo({ narrow = false }: { narrow?: boolean }) {
  const [activeId, setActiveId] = React.useState("crm");
  return (
    <div
      className={
        narrow
          ? "mx-auto h-[560px] w-[360px] overflow-hidden rounded-xl border"
          : "h-[520px] overflow-hidden rounded-xl border"
      }
    >
      <AppShell
        header={
          <AppHeader
            brand={<AppWordmark />}
            title="CRM / Leads"
            actions={<Button size="sm">New</Button>}
          />
        }
        sidebar={
          <AppSidebar>
            <NavigationMenu
              items={items}
              activeId={activeId}
              onSelect={setActiveId}
            />
          </AppSidebar>
        }
      >
        <PageContainer>
          <PageHeader
            title="Leads"
            description="Sample layout content — not an ERP screen."
            actions={
              <Button size="sm" variant="outline">
                Filter
              </Button>
            }
          />
          <ContentArea>
            <p className="text-muted-foreground text-sm">
              Configurable navigation · no hardcoded routes.
            </p>
          </ContentArea>
        </PageContainer>
      </AppShell>
    </div>
  );
}

const meta = {
  title: "Layouts/AppShell",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component:
          "Composed application chrome: header + sidebar + content slots. Dedicated stories also exist for AppHeader, AppSidebar, NavigationMenu, and page primitives. Use generic sample content only — not ERP screens.",
      },
    },
  },
  render: () => <Demo />,
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SelectedNav: Story = {
  render: () => {
    function SelectedDemo() {
      const [activeId, setActiveId] = React.useState("sales");
      return (
        <div className="h-[520px] overflow-hidden rounded-xl border">
          <AppShell
            header={
              <AppHeader
                brand={<AppWordmark />}
                title="Sales / Quotations"
                actions={<Button size="sm">New</Button>}
              />
            }
            sidebar={
              <AppSidebar>
                <NavigationMenu
                  items={items}
                  activeId={activeId}
                  onSelect={setActiveId}
                />
              </AppSidebar>
            }
          >
            <PageContainer>
              <PageHeader
                title="Quotations"
                description="Selected nav state."
              />
              <ContentArea>
                <p className="text-muted-foreground text-sm">
                  Sales is active.
                </p>
              </ContentArea>
            </PageContainer>
          </AppShell>
        </div>
      );
    }
    return <SelectedDemo />;
  },
};

export const NarrowViewport: Story = {
  name: "Responsive",
  render: () => <Demo narrow />,
};

export const WithDarkAtmosphere: Story = {
  name: "Dark LightRays",
  render: () => {
    function AtmosphereDemo() {
      const [activeId, setActiveId] = React.useState("crm");
      return (
        <div className="dark h-[520px] overflow-hidden rounded-xl border">
          <AppShell
            background={<ThemeBackground forceTheme="dark" />}
            header={
              <AppHeader
                brand={<AppWordmark />}
                title="CRM / Leads"
                actions={<Button size="sm">New</Button>}
              />
            }
            sidebar={
              <AppSidebar>
                <NavigationMenu
                  items={items}
                  activeId={activeId}
                  onSelect={setActiveId}
                />
              </AppSidebar>
            }
          >
            <PageContainer>
              <PageHeader
                title="Leads"
                description="AppShell background slot with ThemeBackground (dark LightRays)."
              />
              <ContentArea>
                <p className="text-muted-foreground text-sm">
                  Rays use{" "}
                  <code className="font-mono text-xs">#ffd39a</code> (
                  <code className="font-mono text-xs">--brand-ray-color</code>
                  ).
                </p>
              </ContentArea>
            </PageContainer>
          </AppShell>
        </div>
      );
    }
    return <AtmosphereDemo />;
  },
};
