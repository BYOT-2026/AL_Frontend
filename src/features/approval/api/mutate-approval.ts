import { APPROVAL_API } from "@/features/approval/api/endpoints";
import {
  approvalResponseSchema,
  normalizeApproval,
  type Approval,
} from "@/features/approval/model/approval.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

async function parseApproval(
  data: unknown,
  message: string
): Promise<Approval> {
  const parsed = approvalResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message,
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return normalizeApproval(parsed.data);
}

export async function requestApproval(input: {
  salesOrderId: string;
  reason: string;
}): Promise<Approval> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(APPROVAL_API.list, {
    sales_order_id: input.salesOrderId,
    reason: input.reason,
    kind: "edit_access",
  });
  return parseApproval(data, "Approval create response was unexpected");
}

export async function approveApproval(
  id: string,
  editPolicy?: "once" | "always"
): Promise<Approval> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(APPROVAL_API.approve(id), {
    ...(editPolicy ? { edit_policy: editPolicy } : {}),
  });
  return parseApproval(data, "Approval approve response was unexpected");
}

export async function rejectApproval(id: string): Promise<Approval> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(APPROVAL_API.reject(id), {});
  return parseApproval(data, "Approval reject response was unexpected");
}
