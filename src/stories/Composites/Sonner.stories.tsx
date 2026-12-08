import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";

const meta = { title: "Composites/Toast" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Toaster />
      <Button
        type="button"
        onClick={() =>
          toast.success("Saved", { description: "Document updated." })
        }
      >
        Success toast
      </Button>
    </div>
  ),
};

export const ErrorToast: Story = {
  name: "Error",
  render: () => (
    <div className="flex flex-col gap-3">
      <Toaster />
      <Button
        type="button"
        variant="destructive"
        onClick={() =>
          toast.error("Failed", { description: "Could not save document." })
        }
      >
        Error toast
      </Button>
    </div>
  ),
};

export const LoadingToast: Story = {
  name: "Loading",
  render: () => (
    <div className="flex flex-col gap-3">
      <Toaster />
      <Button type="button" onClick={() => toast.loading("Saving…")}>
        Loading toast
      </Button>
    </div>
  ),
};
