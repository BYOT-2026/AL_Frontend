"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { ApprovalsScreen } from "@/features/approval/components/approvals-screen";
import {
  approveApproval,
  rejectApproval,
} from "@/features/approval/api/mutate-approval";
import { useApprovalsList } from "@/features/approval/hooks/use-approvals-list";
import type { Approval } from "@/features/approval/model/approval.types";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

export function ApprovalsPageClient({
  embedded = false,
}: {
  embedded?: boolean;
} = {}) {
  const queriesEnabled = useAuthenticatedQueriesEnabled();
  const { isBootstrapping, user } = useAuth();
  const queryClient = useQueryClient();
  const listQuery = useApprovalsList(
    { status: "pending", limit: 50, offset: 0 },
    queriesEnabled
  );
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const refresh = async (salesOrderId: string | null) => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("approvals"),
    });
    if (salesOrderId)
      await queryClient.invalidateQueries({
        queryKey: createQueryKey("sales-orders", "detail", salesOrderId),
      });
  };

  const onApprove = async (
    approval: Approval,
    editPolicy?: "once" | "always"
  ) => {
    setBusyId(approval.id);
    try {
      await approveApproval(approval.id, editPolicy);
      await refresh(approval.salesOrderId);
      toast.success(
        editPolicy === "always"
          ? "Edit access approved for always"
          : editPolicy === "once"
            ? "Edit access approved for once"
            : "Request approved"
      );
    } catch (error) {
      toast.error(userFacingApiMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  const onReject = async (approval: Approval) => {
    setBusyId(approval.id);
    try {
      await rejectApproval(approval.id);
      await refresh(approval.salesOrderId);
      toast.success(
        approval.kind === "edit_access"
          ? "Edit access rejected"
          : "Request rejected"
      );
    } catch (error) {
      toast.error(userFacingApiMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  if (isBootstrapping) {
    return null;
  }

  const screen = (
    <ApprovalsScreen
      items={listQuery.data?.items ?? []}
      isLoading={listQuery.isLoading}
      isError={listQuery.isError}
      errorMessage={
        listQuery.error ? userFacingApiMessage(listQuery.error) : undefined
      }
      busyId={busyId}
      currentUserId={user?.id ?? null}
      embedded={embedded}
      onRetry={() => void listQuery.refetch()}
      onApprove={(approval, editPolicy) => void onApprove(approval, editPolicy)}
      onReject={(approval) => void onReject(approval)}
    />
  );

  if (embedded) {
    return screen;
  }

  return (
    <>
      <DashboardChrome title="Overview" />
      {screen}
    </>
  );
}
