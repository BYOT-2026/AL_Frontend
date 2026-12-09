import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/**
 * Local UI state demo — useState / composition only.
 * Server state, auth state, and URL state are documented separately.
 */
function LocalUiStateDemo() {
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState("one");

  return (
    <div className="flex max-w-md flex-col gap-4">
      <div className="space-y-1">
        <h2 className="text-foreground text-sm font-semibold">
          Local UI state
        </h2>
        <p className="text-muted-foreground text-sm">
          Dialog visibility, tabs, and ephemeral selections stay in React local
          state — not global stores.
        </p>
      </div>

      <Button type="button" onClick={() => setOpen((value) => !value)}>
        {open ? "Hide panel" : "Show panel"}
      </Button>
      {open ? (
        <div
          role="region"
          aria-label="Temporary panel"
          className="border-border rounded-lg border px-3 py-2 text-sm"
        >
          Temporary panel content
        </div>
      ) : null}

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="one">One</TabsTrigger>
          <TabsTrigger value="two">Two</TabsTrigger>
        </TabsList>
        <TabsContent value="one">First tab body</TabsContent>
        <TabsContent value="two">Second tab body</TabsContent>
      </Tabs>
    </div>
  );
}

const meta = {
  title: "Infrastructure/State Management",
  component: LocalUiStateDemo,
} satisfies Meta<typeof LocalUiStateDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const LocalUiState: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /show panel/i }));
    await expect(
      canvas.getByRole("region", { name: /temporary panel/i })
    ).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("tab", { name: /two/i }));
    await expect(canvas.getByText(/second tab body/i)).toBeInTheDocument();
  },
};
