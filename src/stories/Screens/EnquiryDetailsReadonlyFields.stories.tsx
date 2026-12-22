import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { EnquiryDetailsReadonlyFields } from "@/features/enquiry/components/enquiry-details-readonly-fields";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";

const enquiry: Enquiry = {
  id: "enq-1",
  enquiryNumber: "enq-26-27-010",
  enquiryDate: "2026-12-15",
  status: "converted",
  referredBy: "Walk-in",
  reason: null,
  referenceId: "ref-1",
  refName: "Acme Corp",
  salesExecutive: "user-1",
  salesExecutiveName: "Priya Shah",
  backupExecutive: ["user-2"],
  backupExecutiveNames: ["Asha Mehta"],
  leadId: null,
  leadName: null,
  customerId: "cust-1",
  customerName: "Acme Corp",
  mobileNumber: "9876543210",
  isPosSale: true,
  createdAt: "2026-12-15T00:00:00Z",
  updatedAt: "2026-12-15T00:00:00Z",
};

const meta = {
  component: EnquiryDetailsReadonlyFields,
  args: {
    enquiry,
    partyOptions: [
      {
        value: "customer:cust-1",
        label: "Acme Corp",
        mobile: "9876543210",
        typeLabel: "Customer",
      },
    ],
    partyValue: "customer:cust-1",
    partyTypeLabel: "Customer",
    mobile: "9876543210",
    referredBy: "Walk-in",
    salesExecutiveId: "user-1",
    backupExecutiveIds: ["user-2"],
    isPosSale: true,
    executiveOptions: [
      { value: "user-1", label: "Priya Shah" },
      { value: "user-2", label: "Asha Mehta" },
    ],
  },
} satisfies Meta<typeof EnquiryDetailsReadonlyFields>;

export default meta;

type Story = StoryObj<typeof meta>;

export const PosSale: Story = {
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

export const NotPosSale: Story = {
  args: {
    isPosSale: false,
    enquiry: { ...enquiry, isPosSale: false },
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("checkbox", {
        name: "Point-of-sale order (reference)",
      })
    ).not.toBeChecked();
  },
};
