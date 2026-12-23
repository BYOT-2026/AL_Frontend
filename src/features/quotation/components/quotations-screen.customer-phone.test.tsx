import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { QuotationsScreen } from "@/features/quotation/components/quotations-screen";
import type { QuotationListItemModel } from "@/features/quotation/model/quotation.types";

afterEach(() => {
  cleanup();
});

const savedRow: QuotationListItemModel = {
  id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  quotationNumber: "qtn-26-27-001",
  status: "draft",
  referenceId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  enquiryId: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  enquiryNumber: null,
  backupExecutiveIds: [],
  backupExecutiveNames: [],
  salesExecutiveName: "Asha",
  customerName: "New customer",
  leadName: null,
  mobileNumber: "9000000001",
  reason: null,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

describe("QuotationsScreen saved customer phone", () => {
  it("shows the saved customer and matching phone on the list", () => {
    render(
      <QuotationsScreen
        items={[savedRow]}
        total={1}
        isLoading={false}
        error={null}
      />
    );

    expect(screen.getByText("New customer")).toBeInTheDocument();
    expect(screen.getByText("9000000001")).toBeInTheDocument();
  });
});
