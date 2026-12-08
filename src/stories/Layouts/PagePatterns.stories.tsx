import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  ContentArea,
  Grid,
  PageContainer,
  PageHeader,
  SectionHeader,
  Stack,
} from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

const meta = {
  title: "Layouts/Page Patterns",
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Stack className="max-w-3xl">
      <PageHeader
        title="Stock overview"
        description="Layout primitives only."
      />
      <SectionHeader title="Categories" description="Sample grid" />
      <Grid>
        {["Panels", "Spots", "Tracks"].map((name) => (
          <Card key={name}>
            <CardHeader>
              <CardTitle>{name}</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground text-sm">
              Sample card
            </CardContent>
          </Card>
        ))}
      </Grid>
    </Stack>
  ),
};

export const WithActions: Story = {
  render: () => (
    <PageContainer className="max-w-3xl border">
      <PageHeader
        title="Purchase queue"
        description="Header actions and content area."
        actions={
          <>
            <Button size="sm" variant="outline">
              Filter
            </Button>
            <Button size="sm">Allocate</Button>
          </>
        }
      />
      <ContentArea>
        <SectionHeader title="Pending lines" />
        <p className="text-muted-foreground text-sm">Content area shell.</p>
      </ContentArea>
    </PageContainer>
  ),
};

export const EmptyContent: Story = {
  render: () => (
    <PageContainer className="max-w-3xl border">
      <PageHeader title="Enquiries" description="Empty content pattern." />
      <ContentArea>
        <EmptyState
          title="No enquiries"
          description="Create one to populate this page shell."
        />
      </ContentArea>
    </PageContainer>
  ),
};

export const NarrowViewport: Story = {
  name: "Responsive",
  render: () => (
    <div className="mx-auto w-[360px] rounded-xl border">
      <PageContainer>
        <PageHeader
          title="Leads"
          description="Narrow layout."
          actions={<Button size="sm">New</Button>}
        />
        <ContentArea>
          <Grid className="grid-cols-1">
            {["Asha Traders", "Metro Lights"].map((name) => (
              <Card key={name}>
                <CardHeader>
                  <CardTitle className="text-base">{name}</CardTitle>
                </CardHeader>
              </Card>
            ))}
          </Grid>
        </ContentArea>
      </PageContainer>
    </div>
  ),
};
