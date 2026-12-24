import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect } from "storybook/test";

import { WorkflowKanban } from "@/features/workflow/components/workflow-kanban";
import type {
  KanbanCard,
  KanbanCounts,
} from "@/features/workflow/model/kanban.types";

const counts: KanbanCounts = {
  enquiry: 1,
  salesQuotation: 0,
  salesOrder: 1,
  finalOrder: 1,
  lost: 1,
};

const cards: KanbanCard[] = [
  {
    referenceId: "ref-enq",
    documentId: "enq-1",
    documentNumber: "ENQ-26-27-004",
    documentStatus: "open",
    refName: "Site A",
    partyName: "Prudhvi",
    salesExecutiveName: "Prudhvi",
    salesExecutiveProfileUrl: null,
    backupExecutiveNames: [],
    date: "2026-12-23",
    stage: "enquiry",
    paymentStatus: null,
    tallyStatus: null,
    isCredited: false,
  },
  {
    referenceId: "ref-so",
    documentId: "so-1",
    documentNumber: "SO-26-27-002",
    documentStatus: "open",
    refName: "Site B",
    partyName: "Prudhvi",
    salesExecutiveName: "Prudhvi",
    salesExecutiveProfileUrl: null,
    backupExecutiveNames: [],
    date: "2026-12-23",
    stage: "sales-order",
    paymentStatus: "unpaid",
    tallyStatus: null,
    isCredited: true,
  },
  {
    referenceId: "ref-fo",
    documentId: "fo-1",
    documentNumber: "FO-26-27-001",
    documentStatus: "open",
    refName: "Site C",
    partyName: "Rahul Varma",
    salesExecutiveName: "Rahul Varma",
    salesExecutiveProfileUrl: null,
    backupExecutiveNames: [],
    date: "2026-12-29",
    stage: "final-order",
    paymentStatus: "paid",
    tallyStatus: "tagged",
    isCredited: false,
  },
];

const emptyCounts: KanbanCounts = {
  enquiry: 0,
  salesQuotation: 0,
  salesOrder: 0,
  finalOrder: 0,
  lost: 0,
};

const meta = {
  component: WorkflowKanban,
  parameters: {
    layout: "fullscreen",
    nextjs: { appDirectory: true },
  },
  decorators: [
    (Story) => {
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      return (
        <QueryClientProvider client={queryClient}>
          <div className="flex h-dvh min-h-0 flex-col p-4">
            <Story />
          </div>
        </QueryClientProvider>
      );
    },
  ],
} satisfies Meta<typeof WorkflowKanban>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { cards, counts },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("region", { name: "Enquiry" })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("region", { name: "Sales Quotation" })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("region", { name: "Lost" })
    ).toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: /Prudhvi ENQ-26-27-004/ })
    ).toBeInTheDocument();
  },
};

export const Empty: Story = {
  args: { cards: [], counts: emptyCounts },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("No items")).toHaveLength(5);
  },
};
