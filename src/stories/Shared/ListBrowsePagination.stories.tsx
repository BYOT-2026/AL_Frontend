import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { ListBrowsePagination } from "@/components/shared/list-browse-pagination";

const meta = {
  component: ListBrowsePagination,
  args: {
    offset: 0,
    limit: 50,
    total: 12,
    itemCount: 12,
    onPageChange: fn(),
  },
} satisfies Meta<typeof ListBrowsePagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SinglePage: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Previous" })
    ).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Next" })).toBeDisabled();
  },
};

export const FirstOfMany: Story = {
  args: {
    total: 80,
    itemCount: 50,
  },
  play: async ({ canvas, userEvent, args }) => {
    await expect(
      canvas.getByRole("button", { name: "Previous" })
    ).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(args.onPageChange).toHaveBeenCalledWith(50);
  },
};

export const LaterPage: Story = {
  args: {
    offset: 50,
    total: 80,
    itemCount: 30,
  },
  play: async ({ canvas, userEvent, args }) => {
    await expect(canvas.getByRole("button", { name: "Next" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Previous" }));
    await expect(args.onPageChange).toHaveBeenCalledWith(0);
  },
};

export const WithPageNumbers: Story = {
  args: {
    total: 80,
    itemCount: 50,
    showPageNumbers: true,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Page 1 of 2")).toBeVisible();
  },
};
