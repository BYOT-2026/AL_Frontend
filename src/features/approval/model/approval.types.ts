import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const approvalResponseSchema = z.object({
  id: apiIdSchema,
  sales_order_id: apiIdSchema.nullable(),
  sales_order_number: z.string().nullable(),
  financial_transaction_number: z.string().nullable().optional(),
  financial_transaction_amount: z.string().nullable().optional(),
  stock_return_id: apiIdSchema.nullable().optional(),
  kind: z.string(),
  status: z.string(),
  edit_policy: z.string().nullable().optional(),
  reason: z.string().nullable().optional(),
  requested_at: z.string(),
  requested_by: apiIdSchema,
  requested_by_name: z.string(),
  decided_at: z.string().nullable().optional(),
  decided_by: apiIdSchema.nullable().optional(),
});

export const approvalListResponseSchema = z.object({
  items: z.array(approvalResponseSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export type Approval = {
  id: string;
  salesOrderId: string | null;
  salesOrderNumber: string | null;
  refundNumber?: string;
  refundAmount?: string;
  stockReturnId?: string;
  kind: string;
  status: string;
  editPolicy: string | null;
  reason: string | null;
  requestedAt: string;
  requestedBy: string;
  requestedByName: string;
  decidedAt: string | null;
  decidedBy: string | null;
};

export type ApprovalListPage = {
  items: Approval[];
  limit: number;
  offset: number;
  total: number;
};

export function normalizeApproval(
  dto: z.infer<typeof approvalResponseSchema>
): Approval {
  return {
    id: dto.id,
    salesOrderId: dto.sales_order_id,
    salesOrderNumber: dto.sales_order_number,
    ...(dto.stock_return_id ? { stockReturnId: dto.stock_return_id } : {}),
    ...(dto.financial_transaction_number
      ? { refundNumber: dto.financial_transaction_number }
      : {}),
    ...(dto.financial_transaction_amount
      ? { refundAmount: dto.financial_transaction_amount }
      : {}),
    kind: dto.kind,
    status: dto.status,
    editPolicy: dto.edit_policy ?? null,
    reason: dto.reason ?? null,
    requestedAt: dto.requested_at,
    requestedBy: dto.requested_by,
    requestedByName: dto.requested_by_name,
    decidedAt: dto.decided_at ?? null,
    decidedBy: dto.decided_by ?? null,
  };
}
