"use client";

import * as React from "react";
import { toast } from "sonner";

import { ActivityTimeline } from "@/components/erp/activity-timeline";
import { ErrorState } from "@/components/ui/error-state";
import { ActivityComposePanel } from "@/features/activity/components/activity-compose-panel";
import {
  ActivityFollowUpOutcomeDialog,
  type ActivityFollowUpOutcomeKind,
} from "@/features/activity/components/activity-follow-up-outcome-dialog";
import { ACTIVITY_WIRE_STATUS } from "@/features/activity/model/activity.constants";
import { useActivityChainActor } from "@/features/activity/hooks/use-activity-chain-actor";
import { groupActivitiesForChain } from "@/features/activity/model/activity-display";
import { useActivities } from "@/features/activity/hooks/use-activities";
import { useScrollToTimelineActivity } from "@/features/activity/hooks/use-scroll-to-timeline-activity";
import { useUpdateActivity } from "@/features/activity/hooks/use-update-activity";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import {
  ACTIVITY_COMPOSE_STICKY_CLASS,
  ACTIVITY_TAB_GRID_CLASS,
} from "@/features/activity/lib/activity-tab-layout";
import {
  activityTimelineUnsavedDescription,
  type ActivityDocumentKind,
} from "@/features/activity/model/activity-document-kind";
import { cn } from "@/lib/utils";

type OutcomeDialogState = {
  activityId: string;
  outcome: ActivityFollowUpOutcomeKind;
};

export function DocumentActivityTimelineTab({
  referenceId,
  documentNumber,
  stageLabel,
  documentKind,
  readOnly = false,
  enabled,
  focusActivityId,
  onFocusActivityHandled,
  className,
}: {
  referenceId: string | null | undefined;
  documentNumber: string | null;
  stageLabel: string | null;
  documentKind: ActivityDocumentKind;
  readOnly?: boolean;
  /** Fetch when the document is persisted. */
  enabled?: boolean;
  /** Scroll to and highlight this activity once the timeline has loaded. */
  focusActivityId?: string | null;
  onFocusActivityHandled?: () => void;
  className?: string;
}) {
  const trimmedReference = referenceId?.trim() ?? "";
  const canLoad = enabled !== false && trimmedReference.length > 0;

  const activitiesQuery = useActivities({
    referenceId: trimmedReference,
    enabled: canLoad,
  });

  const chainActor = useActivityChainActor();

  const groups = React.useMemo(
    () =>
      groupActivitiesForChain(activitiesQuery.data?.items ?? [], {
        defaultActor: chainActor,
        documentStageLabel: stageLabel,
      }),
    [activitiesQuery.data?.items, chainActor, stageLabel]
  );

  const activityIdsInTimeline = React.useMemo(
    () => activitiesQuery.data?.items.map((row) => row.id) ?? [],
    [activitiesQuery.data?.items]
  );

  const focusedActivityId = useScrollToTimelineActivity({
    activityId: focusActivityId,
    activityIdsInTimeline,
    isTimelineReady:
      canLoad &&
      activitiesQuery.isSuccess &&
      !activitiesQuery.isLoading &&
      activityIdsInTimeline.length > 0,
    onConsumed: onFocusActivityHandled,
  });

  const updateActivity = useUpdateActivity(trimmedReference);
  const [outcomeDialog, setOutcomeDialog] =
    React.useState<OutcomeDialogState | null>(null);
  const [loggingOutcomeActivityId, setLoggingOutcomeActivityId] = React.useState<
    string | null
  >(null);

  const handleFollowUpOutcome = React.useCallback(
    (activityId: string, outcome: ActivityFollowUpOutcomeKind) => {
      setOutcomeDialog({ activityId, outcome });
    },
    []
  );

  const handleConfirmOutcome = React.useCallback(
    async (reason: string) => {
      if (!outcomeDialog) return;
      setLoggingOutcomeActivityId(outcomeDialog.activityId);
      try {
        await updateActivity.mutateAsync({
          activityId: outcomeDialog.activityId,
          body: {
            status:
              outcomeDialog.outcome === "success"
                ? ACTIVITY_WIRE_STATUS.success
                : ACTIVITY_WIRE_STATUS.failure,
            reason,
          },
        });
        toast.success(
          outcomeDialog.outcome === "success"
            ? "Follow-up marked success"
            : "Follow-up marked failure"
        );
        setOutcomeDialog(null);
      } catch (error) {
        toast.error("Could not update follow-up", {
          description: userFacingApiMessage(error),
        });
        throw error;
      } finally {
        setLoggingOutcomeActivityId(null);
      }
    },
    [outcomeDialog, updateActivity]
  );

  if (activitiesQuery.isError && trimmedReference) {
    return (
      <ErrorState
        title="Could not load activity"
        description={userFacingApiMessage(activitiesQuery.error)}
      />
    );
  }

  const composeDisabled = readOnly || !trimmedReference;

  return (
    <div className={cn(ACTIVITY_TAB_GRID_CLASS, className)}>
      <ActivityComposePanel
        referenceId={trimmedReference || null}
        documentNumber={documentNumber}
        stageLabel={stageLabel}
        disabled={composeDisabled}
        className={cn(ACTIVITY_COMPOSE_STICKY_CLASS, "w-full justify-self-stretch")}
      />
      <ActivityTimeline
        groups={trimmedReference ? groups : []}
        isLoading={Boolean(trimmedReference) && activitiesQuery.isLoading}
        readOnly={readOnly}
        loggingOutcomeActivityId={loggingOutcomeActivityId}
        onFollowUpOutcome={
          trimmedReference && !readOnly ? handleFollowUpOutcome : undefined
        }
        emptyTitle={
          trimmedReference ? "No activity yet" : "Save the document first"
        }
        emptyDescription={
          trimmedReference
            ? "Log an interaction or schedule a follow-up to start the chain."
            : activityTimelineUnsavedDescription(documentKind)
        }
        focusedActivityId={focusedActivityId}
      />
      <ActivityFollowUpOutcomeDialog
        open={outcomeDialog != null}
        onOpenChange={(open) => {
          if (!open && !loggingOutcomeActivityId) setOutcomeDialog(null);
        }}
        outcome={outcomeDialog?.outcome ?? null}
        busy={loggingOutcomeActivityId != null}
        onConfirm={handleConfirmOutcome}
      />
    </div>
  );
}