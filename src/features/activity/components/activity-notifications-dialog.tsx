"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Clock, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { resolveActivityDocumentRoute } from "@/features/activity/api/resolve-activity-document-route";
import { useActivityChainActor } from "@/features/activity/hooks/use-activity-chain-actor";
import { useActivityNotificationsList } from "@/features/activity/hooks/use-activity-notifications-list";
import { activityChainActorAriaLabel } from "@/features/activity/model/activity-display";
import {
  ACTIVITY_TIMELINE_LABELED_VALUE_LABEL_CLASS,
  ACTIVITY_TIMELINE_LABELED_VALUE_ROW_CLASS,
  ACTIVITY_TIMELINE_LABELED_VALUE_TEXT_CLASS,
} from "@/features/activity/lib/activity-tab-layout";
import {
  formatFollowUpCountLabel,
  groupActivitiesForNotifications,
  type ActivityNotificationGroupView,
} from "@/features/activity/model/activity-notification-display";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import {
  APP_TOP_CENTER_DIALOG_PLACEMENT_CLASS,
  GLASS_DIALOG_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export function ActivityNotificationsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const actor = useActivityChainActor();
  const query = useActivityNotificationsList({
    enabled: open,
    refetchOnMount: "always",
  });
  const groups = React.useMemo(
    () => groupActivitiesForNotifications(query.data?.items ?? []),
    [query.data?.items]
  );

  const [openingKey, setOpeningKey] = React.useState<string | null>(null);

  const activitiesById = React.useMemo(() => {
    const map = new Map(
      (query.data?.items ?? []).map((activity) => [activity.id, activity])
    );
    return map;
  }, [query.data?.items]);

  const navigateToActivityDocument = React.useCallback(
    async (activityId: string) => {
      const activity = activitiesById.get(activityId);
      if (!activity) return;
      const key = `${activity.referenceId}:${activityId}`;
      setOpeningKey(key);
      try {
        const href = await resolveActivityDocumentRoute(activity);
        onOpenChange(false);
        router.push(href);
      } catch (error) {
        toast.error("Could not open document", {
          description: userFacingApiMessage(error),
        });
      } finally {
        setOpeningKey(null);
      }
    },
    [activitiesById, onOpenChange, router]
  );

  const handleDocumentOpen = React.useCallback(
    (group: ActivityNotificationGroupView) => {
      const activityId =
        group.items.find((item) => item.showScheduledMarker)?.id ??
        group.items[0]?.id;
      if (!activityId) return;
      void navigateToActivityDocument(activityId);
    },
    [navigateToActivityDocument]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          GLASS_DIALOG_SHELL_CLASS,
          APP_TOP_CENTER_DIALOG_PLACEMENT_CLASS,
          "flex max-h-[min(32rem,85dvh)] max-w-md flex-col gap-0 overflow-hidden p-0 sm:max-w-lg"
        )}
      >
        <DialogHeader className="border-border/60 border-b px-4 py-3 pr-12">
          <DialogTitle className="text-base font-semibold tracking-tight">
            Notifications
          </DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
          {query.isLoading ? (
            <p className="text-muted-foreground flex items-center justify-center gap-2 py-10 text-sm">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Loading activities…
            </p>
          ) : null}

          {query.isError ? (
            <EmptyState
              title="Could not load notifications"
              description={userFacingApiMessage(query.error)}
            />
          ) : null}

          {!query.isLoading && !query.isError && groups.length === 0 ? (
            <EmptyState
              title="No activities"
              description="Pending follow-ups will appear here."
            />
          ) : null}

          <ul className="m-0 flex list-none flex-col gap-3 p-0">
            {groups.map((group) => (
              <li
                key={group.referenceId}
                className="border-border/60 bg-background/40 flex flex-col gap-3 rounded-lg border p-3 shadow-sm"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2 gap-y-1">
                  <button
                    type="button"
                    className="text-primary inline-flex max-w-full min-w-0 items-center gap-1 text-sm font-semibold tracking-tight hover:underline"
                    disabled={openingKey?.startsWith(`${group.referenceId}:`)}
                    onClick={() => handleDocumentOpen(group)}
                  >
                    <span className="truncate uppercase">
                      {group.documentNumber}
                    </span>
                    <ArrowUpRight className="size-3.5 shrink-0" aria-hidden />
                  </button>
                  {group.stageLabel ? (
                    <Badge variant="secondary" className="h-5 font-normal">
                      {group.stageLabel}
                    </Badge>
                  ) : null}
                  <span className="text-muted-foreground ml-auto text-xs font-medium">
                    {formatFollowUpCountLabel(group.followUpCount)}
                  </span>
                </div>

                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="hover:bg-muted/40 flex w-full min-w-0 items-start gap-2.5 rounded-md p-1 text-left transition-colors"
                        disabled={
                          openingKey === `${group.referenceId}:${item.id}`
                        }
                        onClick={() => void navigateToActivityDocument(item.id)}
                      >
                        <span
                          className={cn(
                            "mt-2 size-2 shrink-0 rounded-full",
                            item.showScheduledMarker
                              ? "bg-primary dark:bg-status-info"
                              : "bg-transparent"
                          )}
                          aria-hidden
                        />
                        <TooltipAvatar actor={actor} />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex min-w-0 items-start justify-between gap-2">
                            <p className="text-foreground text-sm leading-snug font-semibold">
                              {item.title}
                            </p>
                            <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-[11px] tabular-nums">
                              <Clock className="size-3" aria-hidden />
                              {item.dateTimeLabel}
                            </span>
                          </div>
                          {item.remarks ? (
                            <div
                              className={
                                ACTIVITY_TIMELINE_LABELED_VALUE_ROW_CLASS
                              }
                            >
                              <span
                                className={
                                  ACTIVITY_TIMELINE_LABELED_VALUE_LABEL_CLASS
                                }
                              >
                                Remarks:
                              </span>
                              <span
                                className={
                                  ACTIVITY_TIMELINE_LABELED_VALUE_TEXT_CLASS
                                }
                              >
                                {item.remarks}
                              </span>
                            </div>
                          ) : null}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TooltipAvatar({
  actor,
}: {
  actor: ReturnType<typeof useActivityChainActor>;
}) {
  if (!actor) return null;
  return (
    <Avatar
      className="size-8 shrink-0"
      title={activityChainActorAriaLabel(actor)}
    >
      {actor.imageUrl ? <AvatarImage src={actor.imageUrl} alt="" /> : null}
      <AvatarFallback className="text-xs">{actor.initials}</AvatarFallback>
    </Avatar>
  );
}
