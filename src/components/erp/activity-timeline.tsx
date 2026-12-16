"use client";

import * as React from "react";
import { ChevronDown, Loader2, Mail } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  activityChainActorAriaLabel,
  isActivitySystemChainActor,
  parseActivityChainDateBadgeParts,
  type ActivityChainActorView,
  type ActivityChainDateGroup,
} from "@/features/activity/model/activity-display";
import {
  activityTimelineBubbleElementId,
  activityTimelineItemElementId,
} from "@/features/activity/model/activity-timeline-dom";
import {
  ACTIVITY_TAB_COLUMN_MIN_HEIGHT_CLASS,
  ACTIVITY_TIMELINE_CHAIN_CLASS,
  ACTIVITY_TIMELINE_CONTENT_INDENT_CLASS,
  ACTIVITY_TIMELINE_DATE_BADGE_CLASS,
  ACTIVITY_TIMELINE_DATE_DAY_GRID_CLASS,
  ACTIVITY_TIMELINE_FOCUSED_BUBBLE_CLASS,
  ACTIVITY_TIMELINE_LABELED_VALUE_LABEL_CLASS,
  ACTIVITY_TIMELINE_LABELED_VALUE_ROW_CLASS,
  ACTIVITY_TIMELINE_LABELED_VALUE_TEXT_CLASS,
  ACTIVITY_TIMELINE_MESSAGE_ROW_CLASS,
  ACTIVITY_TIMELINE_NODE_ON_TRACK_CLASS,
  ACTIVITY_TIMELINE_SHELL_CLASS,
  ACTIVITY_TIMELINE_TABLE_SHELL_CLASS,
  ACTIVITY_TIMELINE_SPINE_CLASS,
  ACTIVITY_TIMELINE_HEADER_ACCENT_CLASS,
  ACTIVITY_TIMELINE_ACTOR_AVATAR_CONVERGE_CLASS,
  ACTIVITY_TIMELINE_RECORD_BUBBLE_CLASS,
  ACTIVITY_TIMELINE_STAGE_BADGE_CLASS,
  ACTIVITY_TIMELINE_STATUS_BADGE_CLASS,
  ACTIVITY_TIMELINE_SYSTEM_ACTOR_FALLBACK_CLASS,
} from "@/features/activity/lib/activity-tab-layout";
import {
  activityFollowUpStatusBadgeTone,
  statusBadgeClass,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type { ActivityChainDateGroup };

export type ActivityFollowUpOutcome = "success" | "failure";

/**
 * Vertical summary-chain timeline (date bubbles on a spine).
 */
export function ActivityTimeline({
  groups,
  className,
  isLoading,
  emptyTitle = "No activity yet",
  emptyDescription = "Log an interaction or schedule a follow-up to start the chain.",
  readOnly,
  onFollowUpOutcome,
  loggingOutcomeActivityId,
  focusedActivityId,
}: {
  groups: ActivityChainDateGroup[];
  className?: string;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  readOnly?: boolean;
  onFollowUpOutcome?: (
    activityId: string,
    outcome: ActivityFollowUpOutcome
  ) => void | Promise<void>;
  loggingOutcomeActivityId?: string | null;
  focusedActivityId?: string | null;
}) {
  if (isLoading) {
    return (
      <div
        className={cn(
          ACTIVITY_TIMELINE_TABLE_SHELL_CLASS,
          ACTIVITY_TIMELINE_SHELL_CLASS,
          ActivityTimelineSurface,
          "text-muted-foreground flex items-center justify-center gap-2 p-6 text-sm",
          className
        )}
      >
        <Loader2 className="size-4 animate-spin" aria-hidden />
        Loading activity…
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div
        className={cn(
          ACTIVITY_TIMELINE_TABLE_SHELL_CLASS,
          ACTIVITY_TIMELINE_SHELL_CLASS,
          ActivityTimelineSurface,
          "flex flex-col p-4 sm:p-6",
          className
        )}
      >
        <Empty className="border-border/50 bg-background/25 h-full min-h-0 flex-1 border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon" className="bg-primary/10 text-primary">
              <Mail aria-hidden />
            </EmptyMedia>
            <EmptyTitle className="text-base font-semibold">{emptyTitle}</EmptyTitle>
            <EmptyDescription>{emptyDescription}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }

  return (
    <ActivityChainBody
      className={className}
      groups={groups}
      readOnly={readOnly}
      onFollowUpOutcome={onFollowUpOutcome}
      loggingOutcomeActivityId={loggingOutcomeActivityId}
      focusedActivityId={focusedActivityId}
    />
  );
}

const ActivityTimelineSurface = cn(
  ACTIVITY_TAB_COLUMN_MIN_HEIGHT_CLASS,
  "min-h-0 w-full"
);

function ActivityChainBody({
  groups,
  className,
  readOnly,
  onFollowUpOutcome,
  loggingOutcomeActivityId,
  focusedActivityId,
}: {
  groups: ActivityChainDateGroup[];
  className?: string;
  readOnly?: boolean;
  onFollowUpOutcome?: (
    activityId: string,
    outcome: ActivityFollowUpOutcome
  ) => void | Promise<void>;
  loggingOutcomeActivityId?: string | null;
  focusedActivityId?: string | null;
}) {
  return (
    <div
      className={cn(
        ACTIVITY_TIMELINE_TABLE_SHELL_CLASS,
        ACTIVITY_TIMELINE_SHELL_CLASS,
        ActivityTimelineSurface,
        "relative px-3 pt-5 pb-4 sm:px-4 sm:pt-6 sm:pb-6",
        className
      )}
    >
      <div className={ACTIVITY_TIMELINE_CHAIN_CLASS}>
        <div aria-hidden className={ACTIVITY_TIMELINE_SPINE_CLASS} />
        <div
          className={cn(
            "flex flex-col gap-8",
            ACTIVITY_TIMELINE_CONTENT_INDENT_CLASS
          )}
        >
          {groups.map((group, groupIndex) => (
            <section key={group.dateKey} className="relative">
              <ActivityDateBubble dateKey={group.dateKey} />
              <ul className="relative m-0 list-none space-y-5 pb-1 pt-2">
              {group.items.map((item, index) => {
                const Icon = item.icon;
                const isLastInChain =
                  groupIndex === groups.length - 1 &&
                  index === group.items.length - 1;
                const outcomePending = loggingOutcomeActivityId === item.id;
                return (
                  <li
                    key={item.id}
                    id={activityTimelineItemElementId(item.id)}
                    className={cn(
                      "relative scroll-mt-4",
                      isLastInChain ? "pb-0" : "pb-1"
                    )}
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <ActivityChainItemTimestamp
                        metaRight={item.metaRight}
                        className="w-full pr-3 text-right"
                      />
                      <div className={ACTIVITY_TIMELINE_MESSAGE_ROW_CLASS}>
                        <span
                          className={ACTIVITY_TIMELINE_NODE_ON_TRACK_CLASS}
                          aria-hidden
                        />
                        {item.actor ? (
                          <ActivityChainItemActorAvatar
                            actor={item.actor}
                            className={ACTIVITY_TIMELINE_ACTOR_AVATAR_CONVERGE_CLASS}
                            fallbackClassName={
                              isActivitySystemChainActor(item.actor)
                                ? ACTIVITY_TIMELINE_SYSTEM_ACTOR_FALLBACK_CLASS
                                : undefined
                            }
                          />
                        ) : (
                          <span
                            className={cn(
                              ACTIVITY_TIMELINE_ACTOR_AVATAR_CONVERGE_CLASS,
                              "size-8"
                            )}
                            aria-hidden
                          />
                        )}
                        <div
                          id={activityTimelineBubbleElementId(item.id)}
                          key={
                            focusedActivityId === item.id
                              ? `focused-${item.id}`
                              : item.id
                          }
                          className={cn(
                            ACTIVITY_TIMELINE_RECORD_BUBBLE_CLASS,
                            focusedActivityId === item.id &&
                              ACTIVITY_TIMELINE_FOCUSED_BUBBLE_CLASS
                          )}
                        >
                          {item.showStatus && item.statusLabel ? (
                            <div className="absolute top-2 right-2 z-10 max-w-44">
                              {item.canLogOutcome &&
                              !readOnly &&
                              onFollowUpOutcome ? (
                                <ActivityFollowUpOutcomeMenu
                                  statusLabel={item.statusLabel}
                                  disabled={outcomePending}
                                  onSuccess={() =>
                                    void onFollowUpOutcome(item.id, "success")
                                  }
                                  onFailure={() =>
                                    void onFollowUpOutcome(item.id, "failure")
                                  }
                                />
                              ) : (
                                <StatusBadge
                                  status={item.statusLabel}
                                  tone={activityFollowUpStatusBadgeTone(
                                    item.statusLabel
                                  )}
                                  className={ACTIVITY_TIMELINE_STATUS_BADGE_CLASS}
                                />
                              )}
                            </div>
                          ) : null}
                          <div
                            className={cn(
                              "flex min-w-0 flex-wrap items-center gap-2",
                              item.showStatus &&
                                item.statusLabel &&
                                "pr-28"
                            )}
                          >
                            <Icon
                              className={cn(
                                "size-4 shrink-0",
                                ACTIVITY_TIMELINE_HEADER_ACCENT_CLASS
                              )}
                              aria-hidden
                            />
                            <span
                              className={cn(
                                "text-sm font-semibold tracking-tight",
                                ACTIVITY_TIMELINE_HEADER_ACCENT_CLASS
                              )}
                            >
                              {item.kindLabel}
                            </span>
                            {item.stageLabel ? (
                              <Badge
                                variant="secondary"
                                className={ACTIVITY_TIMELINE_STAGE_BADGE_CLASS}
                              >
                                {item.stageLabel}
                              </Badge>
                            ) : null}
                          </div>
                          {item.remarks ? (
                            <div className={ACTIVITY_TIMELINE_LABELED_VALUE_ROW_CLASS}>
                              <span
                                className={ACTIVITY_TIMELINE_LABELED_VALUE_LABEL_CLASS}
                              >
                                Remarks:
                              </span>
                              <span
                                className={ACTIVITY_TIMELINE_LABELED_VALUE_TEXT_CLASS}
                              >
                                {item.remarks}
                              </span>
                            </div>
                          ) : null}
                          {item.showBody ? (
                            <p className="text-foreground/90 text-sm leading-relaxed">
                              {item.body}
                            </p>
                          ) : null}
                          {item.outcome ? (
                            <p className="text-foreground/90 text-sm leading-relaxed">
                              <span className="text-foreground/80 font-medium">
                                Outcome:
                              </span>{" "}
                              {item.outcome}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                    </li>
                );
              })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

const ACTIVITY_FOLLOW_UP_OUTCOME_MENU_ITEM_CLASS = cn(
  ACTIVITY_TIMELINE_STATUS_BADGE_CLASS,
  "w-full cursor-pointer justify-center rounded-full border-0 py-0"
);

function ActivityFollowUpOutcomeMenu({
  statusLabel,
  disabled,
  onSuccess,
  onFailure,
}: {
  statusLabel: string;
  disabled?: boolean;
  onSuccess: () => void;
  onFailure: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            disabled={disabled}
            className={cn(
              statusBadgeClass(statusLabel, {
                tone: activityFollowUpStatusBadgeTone(statusLabel),
              }),
              ACTIVITY_TIMELINE_STATUS_BADGE_CLASS,
              "inline-flex items-center gap-0.5 pr-1.5 pl-2 transition-opacity hover:opacity-90",
              "[&_svg]:text-current",
              "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
              "disabled:pointer-events-none disabled:opacity-50"
            )}
            aria-label={`${statusLabel}. Log follow-up outcome`}
          />
        }
      >
        {statusLabel}
        <ChevronDown className="size-3! shrink-0 opacity-80" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="flex w-auto min-w-28 flex-col gap-1 p-1.5"
      >
        <DropdownMenuItem
          disabled={disabled}
          className={cn(
            statusBadgeClass("Success", {
              tone: activityFollowUpStatusBadgeTone("Success"),
            }),
            ACTIVITY_FOLLOW_UP_OUTCOME_MENU_ITEM_CLASS,
            "focus:bg-[var(--status-success-bg)] focus:text-[var(--status-success-fg)] data-highlighted:bg-[var(--status-success-bg)] data-highlighted:text-[var(--status-success-fg)] dark:focus:bg-[var(--status-success-bg-dark)] dark:focus:text-[var(--status-success-fg-dark)] dark:data-highlighted:bg-[var(--status-success-bg-dark)] dark:data-highlighted:text-[var(--status-success-fg-dark)]"
          )}
          onClick={onSuccess}
        >
          Success
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={disabled}
          className={cn(
            statusBadgeClass("Failure", {
              tone: activityFollowUpStatusBadgeTone("Failure"),
            }),
            ACTIVITY_FOLLOW_UP_OUTCOME_MENU_ITEM_CLASS,
            "focus:bg-[var(--status-danger-bg)] focus:text-[var(--status-danger-fg)] data-highlighted:bg-[var(--status-danger-bg)] data-highlighted:text-[var(--status-danger-fg)] dark:focus:bg-[var(--status-danger-bg-dark)] dark:focus:text-[var(--status-danger-fg-dark)] dark:data-highlighted:bg-[var(--status-danger-bg-dark)] dark:data-highlighted:text-[var(--status-danger-fg-dark)]"
          )}
          onClick={onFailure}
        >
          Failure
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ActivityChainItemTimestamp({
  metaRight,
  className,
}: {
  metaRight: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-muted-foreground block font-mono text-[11px] leading-tight",
        className
      )}
    >
      {metaRight}
    </span>
  );
}

function ActivityChainItemActorAvatar({
  actor,
  className,
  fallbackClassName,
}: {
  actor: ActivityChainActorView | null;
  className?: string;
  fallbackClassName?: string | null;
}) {
  if (!actor) return null;

  const ariaLabel = activityChainActorAriaLabel(actor);
  const avatar = (
    <Avatar className={cn("size-8", className)} aria-label={ariaLabel}>
      {actor.imageUrl ? <AvatarImage src={actor.imageUrl} alt="" /> : null}
      <AvatarFallback
        className={cn("text-xs font-medium", fallbackClassName)}
      >
        {actor.initials}
      </AvatarFallback>
    </Avatar>
  );

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span className="inline-flex shrink-0 outline-none" />
        }
      >
        {avatar}
      </TooltipTrigger>
      <TooltipContent side="left" className="max-w-xs text-pretty">
        {actor.displayName?.trim() ?? actor.username}
      </TooltipContent>
    </Tooltip>
  );
}

function ActivityDateBubble({ dateKey }: { dateKey: string }) {
  const { tensDigit, unitsDigit, monthYearLabel } =
    parseActivityChainDateBadgeParts(dateKey);

  return (
    <div className={ACTIVITY_TIMELINE_DATE_BADGE_CLASS}>
      <span className={ACTIVITY_TIMELINE_DATE_DAY_GRID_CLASS}>
        <span className="text-right" aria-hidden={tensDigit.length === 0}>
          {tensDigit || "\u00a0"}
        </span>
        <span>{unitsDigit}</span>
      </span>
      <span>{monthYearLabel}</span>
    </div>
  );
}