import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";

function Demo({
  tone = "default",
  busy = false,
  onConfirm = fn(),
}: {
  tone?: "default" | "destructive";
  busy?: boolean;
  onConfirm?: () => void;
}) {
  const [open, setOpen] = React.useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <ConfirmationDialog
        open={open}
        onOpenChange={setOpen}
        title={tone === "destructive" ? "Delete row?" : "Submit order?"}
        description="This action will update the document status."
        tone={tone}
        confirmLabel={tone === "destructive" ? "Delete" : "Confirm"}
        busy={busy}
        onConfirm={onConfirm}
      />
    </>
  );
}

const meta = { title: "Composites/ConfirmationDialog" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Demo />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Confirm" }));
  },
};

export const Destructive: Story = {
  render: () => <Demo tone="destructive" />,
};

export const Busy: Story = {
  render: () => <Demo busy />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Confirm" })
    ).toBeDisabled();
  },
};
