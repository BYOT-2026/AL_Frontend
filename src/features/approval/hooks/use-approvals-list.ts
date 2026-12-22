"use client";

import { useQuery } from "@tanstack/react-query";

import { listApprovals } from "@/features/approval/api/list-approvals";
import { createQueryKey } from "@/lib/query/query-keys";

export function useApprovalsList(
  query: { status?: string; limit?: number; offset?: number },
  enabled: boolean
) {
  return useQuery({
    queryKey: createQueryKey("approvals", "list", query),
    enabled,
    queryFn: () => listApprovals(query),
  });
}
