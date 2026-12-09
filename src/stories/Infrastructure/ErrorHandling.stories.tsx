import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

function ErrorPresentationDemo({
  variant,
}: {
  variant: "inline" | "error-state" | "empty" | "loading" | "toast";
}) {
  if (variant === "inline") {
    return (
      <p role="alert" className="text-destructive text-sm">
        Email is already registered
      </p>
    );
  }

  if (variant === "empty") {
    return (
      <EmptyState
        title="No results"
        description="Adjust filters or clear search."
      />
    );
  }

  if (variant === "loading") {
    return <LoadingState label="Loading…" />;
  }

  if (variant === "toast") {
    return (
      <div className="space-y-3">
        <Toaster />
        <Button
          type="button"
          onClick={() => toast.error("Could not refresh the list")}
        >
          Show toast
        </Button>
      </div>
    );
  }

  return (
    <ErrorState
      title="Failed to load"
      description="A server error interrupted this request."
    >
      <Button type="button" variant="outline">
        Retry
      </Button>
    </ErrorState>
  );
}

const meta = {
  title: "Infrastructure/Error Handling",
  component: ErrorPresentationDemo,
} satisfies Meta<typeof ErrorPresentationDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InlineFieldError: Story = {
  args: { variant: "inline" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      /email is already registered/i
    );
  },
};

export const ErrorStatePresentation: Story = {
  args: { variant: "error-state" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/failed to load/i)).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /retry/i })
    ).toBeInTheDocument();
  },
};

export const EmptyStatePresentation: Story = {
  args: { variant: "empty" },
};

export const LoadingStatePresentation: Story = {
  args: { variant: "loading" },
};

export const ToastNotification: Story = {
  args: { variant: "toast" },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /show toast/i }));
  },
};
