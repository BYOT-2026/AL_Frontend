"use client";

import * as React from "react";
import { ChevronDown, Loader2, Mail } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  parseActivityChainDateBadgeParts,
  type ActivityChainActorView,
  type ActivityChainDateGroup,
} from "@/features/activity/model/activity-display";
import {
  ACTIVITY_TAB_COLUMN_MIN_HEIGHT_CLASS,
  ACTIVITY_TIMELINE_CHAIN_CLASS,
  ACTIVITY_TIMELINE_CONTENT_INDENT_CLASS,
  ACTIVITY_TIMELINE_DATE_BADGE_CLASS,
  ACTIVITY_TIMELINE_DATE_DAY_GRID_CLASS,
  ACTIVITY_TIMELINE_NODE_ON_TRACK_CLASS,
  ACTIVITY_TIMELINE_SHELL_CLASS,
  ACTIVITY_TIMELINE_SPINE_CLASS,
  ACTIVITY_TIMELINE_HEADER_ACCENT_CLASS,
  ACTIVITY_TIMELINE_STAGE_BADGE_CLASS,
} from "@/features/activity/lib/activity-tab-layout";
import { GLASS_TABLE_SHELL_CLASS } from "@/lib/status-styles";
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
}) {
  if (isLoading) {
    return (
      <div
        className={cn(
          GLASS_TABLE_SHELL_CLASS,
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
          GLASS_TABLE_SHELL_CLASS,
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
}: {
  groups: ActivityChainDateGroup[];
  className?: string;
  readOnly?: boolean;
  onFollowUpOutcome?: (
    activityId: string,
    outcome: ActivityFollowUpOutcome
  ) => void | Promise<void>;
  loggingOutcomeActivityId?: string | null;
}) {
  return (
    <div
      className={cn(
        GLASS_TABLE_SHELL_CLASS,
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
                    className={cn("relative", isLastInChain ? "pb-0" : "pb-1")}
                  >
                    <span
                      className={ACTIVITY_TIMELINE_NODE_ON_TRACK_CLASS}
                      aria-hidden
                    />
                    <div className="flex items-start gap-2">
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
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
                          {item.showStatus && item.statusLabel ? (
                            <span
                              className={cn(
                                "text-xs font-medium",
                                item.statusTone === "success" &&
                                  "text-status-success",
                                item.statusTone === "danger" &&
                                  "text-status-danger",
                                item.statusTone === "muted" &&
                                  "text-muted-foreground"
                              )}
                            >
                              {item.statusLabel}
                            </span>
                          ) : null}
                          {item.canLogOutcome &&
                          !readOnly &&
                          onFollowUpOutcome ? (
                            <ActivityFollowUpOutcomeMenu
                              disabled={outcomePending}
                              onSuccess={() =>
                                void onFollowUpOutcome(item.id, "success")
                              }
                              onFailure={() =>
                                void onFollowUpOutcome(item.id, "failure")
                              }
                            />
                          ) : null}
                        </div>
                        {item.outcome ? (
                          <p className="text-muted-foreground text-sm leading-relaxed">
                            <span className="text-foreground/80 font-medium">
                              Outcome:
                            </span>{" "}
                            {item.outcome}
                          </p>
                        ) : null}
                        {item.showBody ? (
                          <p className="text-foreground/90 text-sm leading-relaxed">
                            {item.body}
                          </p>
                        ) : null}
                        {item.remarks ? (
                          <p className="text-muted-foreground text-sm leading-relaxed">
                            {item.remarks}
                          </p>
                        ) : null}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <ActivityChainItemTimestamp metaRight={item.metaRight} />
                        <ActivityChainItemActorAvatar actor={item.actor} />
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

function ActivityFollowUpOutcomeMenu({
  disabled,
  onSuccess,
  onFailure,
}: {
  disabled?: boolean;
  onSuccess: () => void;
  onFailure: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={disabled}
            className="text-muted-foreground size-7 shrink-0"
            aria-label="Log follow-up outcome"
          />
        }
      >
        <ChevronDown className="size-4" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-36">
        <DropdownMenuItem
          disabled={disabled}
          className="text-status-success focus:text-status-success"
          onClick={onSuccess}
        >
          Success
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={disabled}
          className="text-status-danger focus:text-status-danger"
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
        "text-muted-foreground justify-self-end text-right font-mono text-[11px] leading-tight",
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
}: {
  actor: ActivityChainActorView | null;
  className?: string;
}) {
  if (!actor) return null;

  const ariaLabel = activityChainActorAriaLabel(actor);
  const avatar = (
    <Avatar className="size-8" aria-label={ariaLabel}>
      {actor.imageUrl ? <AvatarImage src={actor.imageUrl} alt="" /> : null}
      <AvatarFallback className="text-xs font-medium">
        {actor.initials}
      </AvatarFallback>
    </Avatar>
  );

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className={cn(
              "inline-flex justify-self-end outline-none",
              className
            )}
          />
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