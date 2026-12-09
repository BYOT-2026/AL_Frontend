import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";

import { Button } from "@/components/ui/button";
import { AvatarCropDialog } from "@/features/profile/components/avatar-crop-dialog";

const meta = {
  component: AvatarCropDialog,
  parameters: { layout: "centered" },
  args: {
    imageSrc: "/branding/arkah-logo.png",
    onOpenChange: fn(),
    onCropped: fn(),
  },
} satisfies Meta<typeof AvatarCropDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
  args: { open: true },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: /adjust photo/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /^apply$/i })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /zoom in/i })
    ).toBeInTheDocument();
  },
};

export const CancelCloses: Story = {
  args: { open: true },
  render: (args) => {
    function Demo() {
      const [open, setOpen] = React.useState(true);
      return (
        <div>
          <Button type="button" onClick={() => setOpen(true)}>
            Open crop
          </Button>
          <AvatarCropDialog
            {...args}
            open={open}
            onOpenChange={(next) => {
              setOpen(next);
              args.onOpenChange?.(next);
            }}
          />
        </div>
      );
    }
    return <Demo />;
  },
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: /^cancel$/i }));
    await expect(args.onOpenChange).toHaveBeenCalledWith(false);
  },
};
