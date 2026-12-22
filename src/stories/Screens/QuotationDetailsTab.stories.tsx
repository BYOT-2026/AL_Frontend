import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn } from "storybook/test";

import { QuotationDetailsTab } from "@/features/quotation/components/quotation-details-tab";
import { QUOTATION_HEADER_DEFAULTS } from "@/features/quotation/model/quotation-header.schema";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";

const detail: QuotationDetailModel = {
  id: "qt-1",
  quotationNumber: "qt-26-27-001",
  status: "submitted",
  referenceId: "ref-1",
  enquiryId: null,
  refName: "Acme Corp",
  salesExecutiveId: "user-1",
  backupExecutiveIds: ["user-2"],
  leadId: null,
  customerId: "cust-1",
  leadName: null,
  customerName: "Acme Corp",
  mobileNumber: "9876543210",
  referredBy: "Walk-in",
  isCredited: false,
  isPosSale: true,
  termsAndConditions: null,
  reason: null,
  createdAt: "2026-12-15T00:00:00Z",
  updatedAt: "2026-12-15T00:00:00Z",
  items: [],
  salesOrderId: null,
};

const header = {
  ...QUOTATION_HEADER_DEFAULTS,
  partyValue: "customer:cust-1",
  partyTypeLabel: "Customer",
  mobile: "9876543210",
  referredBy: "Walk-in",
  salesExecutiveId: "user-1",
  backupExecutiveIds: ["user-2"],
  isPosSale: true,
};

const meta = {
  component: QuotationDetailsTab,
  args: {
    mode: "readonly",
    detail,
    header,
    onHeaderChange: fn(),
    partyOptions: [
      {
        value: "customer:cust-1",
        label: "Acme Corp",
        mobile: "9876543210",
        typeLabel: "Customer",
      },
    ],
    executiveOptions: [
      { value: "user-1", label: "Priya Shah" },
      { value: "user-2", label: "Asha Mehta" },
    ],
    salesExecutiveNameById: new Map([
      ["user-1", "Priya Shah"],
      ["user-2", "Asha Mehta"],
    ]),
  },
} satisfies Meta<typeof QuotationDetailsTab>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ReadonlyPosSale: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: /Party Name/ })
    ).toHaveValue("Acme Corp");
    const pos = canvas.getByRole("checkbox", {
      name: "Point-of-sale order (reference)",
    });
    await expect(pos).toBeChecked();
    await expect(pos).toBeDisabled();
    const backup = canvas.getByText("Backup Executive");
    const posLabel = canvas.getByText("POS sale");
    await expect(
      backup.compareDocumentPosition(posLabel) & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  },
};

export const Editable: Story = {
  args: {
    mode: "editable",
    detail: { ...detail, status: "draft" },
  },
  play: async ({ canvas, userEvent, args }) => {
    const pos = canvas.getByRole("checkbox", {
      name: "Point-of-sale order (reference)",
    });
    await expect(pos).toBeChecked();
    await userEvent.click(pos);
    await expect(args.onHeaderChange).toHaveBeenCalled();
  },
};
