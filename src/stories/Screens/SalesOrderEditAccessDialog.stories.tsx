import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { Button } from "@/components/ui/button";
import { SalesOrderEditAccessDialog } from "@/features/sales-order/components/sales-order-edit-access-dialog";

const onRequest = fn();
const onOpenChange = fn();

function SalesOrderEditAccessDialogHarness({
  initialOpen = true,
  busy = false,
}: {
  initialOpen?: boolean;
  busy?: boolean;
}) {
  const [open, setOpen] = React.useState(initialOpen);
  const [reason, setReason] = React.useState("");

  return (
    <div className="bg-background text-foreground min-h-dvh p-6">
      <Button type="button" size="sm" onClick={() => setOpen(true)}>
        Request Edit Access
      </Button>
      <SalesOrderEditAccessDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange(next);
        }}
        reason={reason}
        onReasonChange={setReason}
        busy={busy}
        onRequest={onRequest}
      />
    </div>
  );
}

const meta = {
  component: SalesOrderEditAccessDialog,
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    onOpenChange,
    reason: "",
    onReasonChange: fn(),
    onRequest,
  },
  render: () => <SalesOrderEditAccessDialogHarness />,
} satisfies Meta<typeof SalesOrderEditAccessDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};

export const Closed: Story = {
  render: () => <SalesOrderEditAccessDialogHarness initialOpen={false} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Request Edit Access" })
    );
    await expect(
      canvas.getByRole("button", { name: "Request Edit Access" })
    ).toBeInTheDocument();
  },
};

export const Busy: Story = {
  render: () => <SalesOrderEditAccessDialogHarness busy />,
};
