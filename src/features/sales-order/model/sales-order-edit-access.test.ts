import { describe, expect, it } from "vitest";

import {
  canEditSalesOrderLines,
  canRequestSalesOrderEditAccess,
  pendingSalesOrderEditAccess,
  salesOrderEditAccessBadge,
} from "@/features/sales-order/model/sales-order-edit-access";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";

const confirmed: SalesOrderDetail = {
  id: "so-1",
  salesOrderNumber: "so-26-27-001",
  referenceId: "ref-1",
  quotationId: "qt-1",
  quotationNumber: null,
  customerName: null,
  leadName: null,
  orderDate: "2026-12-21",
  status: "confirmed",
  refName: "Acme Corp",
  customerId: "cust-1",
  leadId: null,
  confirmedAt: "2026-12-21T10:00:00Z",
  canceledAt: null,
  cancelReason: null,
  salesExecutiveId: "user-1",
  salesExecutiveName: null,
  backupExecutiveIds: [],
  backupExecutiveNames: [],
  mobileNumber: "9876543210",
  referredBy: null,
  isPosSale: false,
  isApproveOnce: false,
  isAlwaysApprove: false,
  lines: [],
  approvals: [],
};

describe("canRequestSalesOrderEditAccess", () => {
  it("allows a confirmed order with no grant and no pending request", () => {
    expect(canRequestSalesOrderEditAccess(confirmed)).toBe(true);
  });

  it("hides the request on a draft order", () => {
    expect(
      canRequestSalesOrderEditAccess({ ...confirmed, status: "draft" })
    ).toBe(false);
  });

  it("hides the request when a once or always grant is already active", () => {
    expect(
      canRequestSalesOrderEditAccess({ ...confirmed, isApproveOnce: true })
    ).toBe(false);
    expect(
      canRequestSalesOrderEditAccess({ ...confirmed, isAlwaysApprove: true })
    ).toBe(false);
  });

  it("hides the request while an edit-access approval is pending", () => {
    const pending = {
      ...confirmed,
      approvals: [
        {
          id: "appr-1",
          kind: "edit_access",
          status: "pending",
          editPolicy: "once",
          reason: "Need to correct quantity",
        },
      ],
    };
    expect(pendingSalesOrderEditAccess(pending)?.id).toBe("appr-1");
    expect(canRequestSalesOrderEditAccess(pending)).toBe(false);
  });
});

describe("canEditSalesOrderLines", () => {
  it("keeps a confirmed order locked until edit access is granted", () => {
    expect(canEditSalesOrderLines(confirmed)).toBe(false);
  });

  it("unlocks a confirmed order after a once or always grant", () => {
    expect(canEditSalesOrderLines({ ...confirmed, isApproveOnce: true })).toBe(
      true
    );
    expect(
      canEditSalesOrderLines({ ...confirmed, isAlwaysApprove: true })
    ).toBe(true);
  });

  it("keeps a draft order editable and a canceled order locked", () => {
    expect(canEditSalesOrderLines({ ...confirmed, status: "draft" })).toBe(
      true
    );
    expect(canEditSalesOrderLines({ ...confirmed, status: "canceled" })).toBe(
      false
    );
  });
});

describe("salesOrderEditAccessBadge", () => {
  it("shows one pending badge after a request", () => {
    expect(
      salesOrderEditAccessBadge({
        ...confirmed,
        approvals: [
          {
            id: "appr-1",
            kind: "edit_access",
            status: "pending",
            editPolicy: null,
            reason: "Need to correct quantity",
          },
        ],
      })
    ).toEqual({ status: "Edit requested", tone: "warning" });
  });

  it("shows the grant badge for the approval type", () => {
    expect(
      salesOrderEditAccessBadge({ ...confirmed, isApproveOnce: true })
    ).toEqual({ status: "Approved once", tone: "info" });
    expect(
      salesOrderEditAccessBadge({ ...confirmed, isAlwaysApprove: true })
    ).toEqual({ status: "Approved always", tone: "info" });
  });

  it("hides request and grant badges after the order is submitted", () => {
    expect(
      salesOrderEditAccessBadge({
        ...confirmed,
        status: "submitted",
        isApproveOnce: true,
      })
    ).toBeNull();
    expect(
      salesOrderEditAccessBadge({
        ...confirmed,
        status: "submitted",
        isAlwaysApprove: true,
      })
    ).toBeNull();
    expect(
      salesOrderEditAccessBadge({
        ...confirmed,
        status: "submitted",
        approvals: [
          {
            id: "appr-1",
            kind: "edit_access",
            status: "pending",
            editPolicy: null,
            reason: "Need to correct quantity",
          },
        ],
      })
    ).toBeNull();
  });
});

it("allows direct confirmed edits for the resolved bypass permission", () => {
  expect(canEditSalesOrderLines(confirmed, true)).toBe(true);
  expect(canRequestSalesOrderEditAccess(confirmed, true)).toBe(false);
  expect(
    canEditSalesOrderLines({ ...confirmed, status: "canceled" }, true)
  ).toBe(false);
});
