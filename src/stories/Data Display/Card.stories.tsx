import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const meta = { title: "Data Display/Card", component: Card } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Open enquiries</CardTitle>
        <CardDescription>This week</CardDescription>
      </CardHeader>
      <CardContent className="text-2xl font-bold tabular-nums">24</CardContent>
    </Card>
  ),
};

export const WithFooter: Story = {
  render: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Purchase queue</CardTitle>
        <CardDescription>Pending allocation</CardDescription>
      </CardHeader>
      <CardContent className="text-muted-foreground text-sm">
        8 items need review.
      </CardContent>
      <CardFooter>
        <Button size="sm">Open queue</Button>
      </CardFooter>
    </Card>
  ),
};

export const LongContent: Story = {
  render: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Site survey summary</CardTitle>
        <CardDescription>Lobby retrofit</CardDescription>
      </CardHeader>
      <CardContent className="text-muted-foreground text-sm">
        Customer requested warmer CCT options matching existing Arkah track
        lights. Lead time depends on driver stock and installation window.
      </CardContent>
    </Card>
  ),
};
