import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";
import { ActivityTimeline } from "@/components/erp/activity-timeline";

const items = [
  {
    id: "1",
    author: "Asha",
    action: "Call",
    interactionType: "Call" as const,
    dateLabel: "12 Mar 2026",
    timeLabel: "10:15",
    note: "Customer requested warmer CCT options.",
    outcome: "Success" as const,
  },
  {
    id: "2",
    author: "Ravi",
    action: "Mail",
    interactionType: "Mail" as const,
    dateLabel: "11 Mar 2026",
    timeLabel: "16:40",
    note: "Sent revised quotation.",
  },
  {
    id: "3",
    author: "Meera Krishnamurthy",
    action: "Visit",
    interactionType: "Visit" as const,
    dateLabel: "10 Mar 2026",
    timeLabel: "09:05",
    note: "On-site survey for lobby retrofit covering track lights, emergency exit signage, and driver spare stock availability across two warehouses with follow-up required.",
    outcome: "Failure" as const,
  },
];

const meta = {
  title: "ERP Components/ActivityTimeline",
  component: ActivityTimeline,
  args: {
    onAddNote: fn(),
    items,
  },
} satisfies Meta<typeof ActivityTimeline>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, args }) => {
    await userEvent.type(canvas.getByRole("textbox"), "Follow up next week");
    await userEvent.click(canvas.getByRole("button", { name: "Add note" }));
    await expect(args.onAddNote).toHaveBeenCalled();
  },
};

export const Empty: Story = { args: { items: [] } };

export const LongContent: Story = {
  args: { items: [items[2]] },
};

export const FailureOutcome: Story = {
  args: {
    items: items.filter((item) => item.outcome === "Failure"),
  },
};
