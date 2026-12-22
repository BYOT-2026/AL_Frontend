import { APPROVAL_API } from "@/features/approval/api/endpoints";
import {
  approvalListResponseSchema,
  normalizeApproval,
  type ApprovalListPage,
} from "@/features/approval/model/approval.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function listApprovals(
  query: {
    status?: string;
    limit?: number;
    offset?: number;
  } = {}
): Promise<ApprovalListPage> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(APPROVAL_API.list, {
    query: {
      ...(query.status ? { status: query.status } : {}),
      ...(query.limit !== undefined ? { limit: query.limit } : {}),
      ...(query.offset !== undefined ? { offset: query.offset } : {}),
    },
  });
  const parsed = approvalListResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Approvals list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return {
    items: parsed.data.items.map(normalizeApproval),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}
