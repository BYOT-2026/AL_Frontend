import * as React from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { Pagination } from "@/components/ui/pagination";

function Demo({
  initial = 2,
  pageCount = 8,
}: {
  initial?: number;
  pageCount?: number;
}) {
  const [page, setPage] = React.useState(initial);
  return (
    <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
  );
}

const meta = { title: "Data Display/Pagination" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Demo />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Next page" }));
    await expect(canvas.getByText("3 / 8")).toBeInTheDocument();
  },
};

export const FirstPage: Story = {
  render: () => <Demo initial={1} />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Previous page" })
    ).toBeDisabled();
  },
};

export const LastPage: Story = {
  render: () => <Demo initial={8} />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Next page" })
    ).toBeDisabled();
  },
};
