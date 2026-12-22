import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { PurchaseListScreen } from "@/features/purchase-list/components/purchase-list-screen";
import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";

const draftRow: PurchaseListItem = {
  id: "draft-1",
  itemId: "item-1",
  itemCode: "ARK-18W",
  itemName: "LED Panel 18W",
  uom: "Nos",
  sourceType: "sales_order",
  state: "Draft",
  requiredQty: "4.000000",
  requestedQty: "4.000000",
  plant: "Plant A",
  outstandingSoQty: "4.000000",
  availableStock: "0.000000",
  pendingQty: null,
  allocatedQty: null,
  reservedQty: null,
  cancelledQty: null,
  reconciledQty: null,
  itemStatus: null,
  batchNo: null,
  submittedAt: null,
  manuallyEdited: false,
  customerName: "Acme Corp",
  salesExecutiveName: "Jordan Manager",
  createdByName: null,
  salesOrders: [
    {
      id: "11111111-1111-4111-8111-111111111111",
      salesOrderNumber: "SO-26-27-001",
      customerName: "Acme Corp",
      salesExecutiveName: "Jordan Manager",
    },
  ],
  poAllocations: [],
};

const meta = {
  component: PurchaseListScreen,
  args: {
    tab: "editable" as const,
    onTabChange: fn(),
    draftItems: [draftRow],
    submittedItems: [],
    selectedIds: ["draft-1"],
    onToggleSelected: fn(),
    onSelectAllDraft: fn(),
    onPatchDraft: fn(),
  },
} satisfies Meta<typeof PurchaseListScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Editable: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("LED Panel 18W")).toBeVisible();
  },
};

export const SubmittedTab: Story = {
  args: {
    tab: "submitted",
    draftItems: [],
    submittedItems: [{ ...draftRow, id: "sub-1", state: "Submitted" }],
    selectedIds: [],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("LED Panel 18W")).toBeVisible();
  },
};

export const Empty: Story = {
  args: {
    draftItems: [],
    submittedItems: [],
    selectedIds: [],
  },
};

export const Loading: Story = {
  args: {
    isLoading: true,
  },
};

export const ErrorState: Story = {
  name: "Error",
  args: {
    isError: true,
    errorMessage: "The purchase list request failed.",
    onRetry: fn(),
  },
};