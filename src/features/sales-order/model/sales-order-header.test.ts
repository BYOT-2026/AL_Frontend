import { describe, expect, it } from "vitest";

import {
  salesOrderCreateHeaderError,
  salesOrderPartyIds,
} from "@/features/sales-order/model/sales-order-header";

const customerId = "11111111-1111-4111-8111-111111111111";
const leadId = "22222222-2222-4222-8222-222222222222";
const executiveId = "33333333-3333-4333-8333-333333333333";

describe("sales order header", () => {
  it("requires a customer selection", () => {
    expect(
      salesOrderCreateHeaderError({
        partyValue: "",
        partyTypeLabel: "",
        mobile: "9876543210",
        referredBy: "",
        salesExecutiveId: executiveId,
        backupExecutiveIds: [],
        isPosSale: false,
      })
    ).toBe("Select customer only.");
  });

  it("requires a customer before create", () => {
    expect(
      salesOrderCreateHeaderError({
        partyValue: `lead:${leadId}`,
        partyTypeLabel: "Lead",
        mobile: "9876543210",
        referredBy: "",
        salesExecutiveId: executiveId,
        backupExecutiveIds: [],
        isPosSale: false,
      })
    ).toBe("Assign a customer before creating a sales order.");
  });

  it("accepts a customer with mobile and sales executive", () => {
    expect(
      salesOrderCreateHeaderError({
        partyValue: `customer:${customerId}`,
        partyTypeLabel: "Customer",
        mobile: "9876543210",
        referredBy: "Walk-in",
        salesExecutiveId: executiveId,
        backupExecutiveIds: [],
        isPosSale: true,
      })
    ).toBeNull();
    expect(salesOrderPartyIds(`customer:${customerId}`)).toEqual({
      customerId,
      leadId: null,
    });
  });
});
