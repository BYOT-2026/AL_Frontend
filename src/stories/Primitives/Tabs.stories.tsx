import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const meta = {
  title: "Primitives/Tabs",
  component: Tabs,
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="docs">Documents</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="text-sm">
        Overview content
      </TabsContent>
      <TabsContent value="activity" className="text-sm">
        Activity content
      </TabsContent>
      <TabsContent value="docs" className="text-sm">
        Documents content
      </TabsContent>
    </Tabs>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("tab", { name: "Activity" }));
    await expect(canvas.getByText("Activity content")).toBeVisible();
  },
};

export const LineVariant: Story = {
  render: () => (
    <Tabs defaultValue="overview" className="w-full max-w-md">
      <TabsList variant="line">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="docs">Documents</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview</TabsContent>
      <TabsContent value="activity">Activity</TabsContent>
      <TabsContent value="docs">Documents</TabsContent>
    </Tabs>
  ),
};

export const Vertical: Story = {
  render: () => (
    <Tabs
      defaultValue="overview"
      orientation="vertical"
      className="w-full max-w-lg"
    >
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="docs">Documents</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content</TabsContent>
      <TabsContent value="activity">Activity content</TabsContent>
      <TabsContent value="docs">Documents content</TabsContent>
    </Tabs>
  ),
};

export const ManyTabs: Story = {
  render: () => (
    <div className="max-w-sm overflow-x-auto">
      <Tabs defaultValue="t1">
        <TabsList>
          {Array.from({ length: 8 }, (_, i) => (
            <TabsTrigger key={i} value={`t${i + 1}`}>
              Tab {i + 1}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="t1">First panel</TabsContent>
      </Tabs>
    </div>
  ),
};
