import { describe, expect, it } from "vitest";

import {
  approvalResponseSchema,
  normalizeApproval,
} from "@/features/approval/model/approval.types";

describe("normalizeApproval", () => {
  it("maps the wire payload to the approval model", () => {
    const parsed = approvalResponseSchema.parse({
      id: "appr-1",
      sales_order_id: "so-1",
      sales_order_number: "so-26-27-001",
      kind: "edit_access",
      status: "pending",
      edit_policy: null,
      reason: "Need to correct quantity",
      requested_at: "2026-12-21T10:00:00Z",
      requested_by: "user-1",
      requested_by_name: "Priya Shah",
      decided_at: null,
      decided_by: null,
    });
    expect(normalizeApproval(parsed)).toEqual({
      id: "appr-1",
      salesOrderId: "so-1",
      salesOrderNumber: "so-26-27-001",
      kind: "edit_access",
      status: "pending",
      editPolicy: null,
      reason: "Need to correct quantity",
      requestedAt: "2026-12-21T10:00:00Z",
      requestedBy: "user-1",
      requestedByName: "Priya Shah",
      decidedAt: null,
      decidedBy: null,
    });
  });
});

it("retains refund details for a request without a sales order", () => {
  const dto = approvalResponseSchema.parse({
    id: "approval-1",
    sales_order_id: null,
    sales_order_number: null,
    financial_transaction_number: "rf-1",
    financial_transaction_amount: "1250.50",
    kind: "refund",
    status: "pending",
    requested_at: "2026-12-21T10:00:00Z",
    requested_by: "user-1",
    requested_by_name: "Priya Shah",
  });
  expect(normalizeApproval(dto)).toMatchObject({
    salesOrderId: null,
    refundNumber: "rf-1",
    refundAmount: "1250.50",
  });
});
