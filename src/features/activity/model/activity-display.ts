import {
  ACTIVITY_CHAIN_KIND_ICON,
  ACTIVITY_WIRE_STATUS,
  ACTIVITY_WIRE_TYPE,
  activityViaDisplayLabel,
} from "@/features/activity/model/activity.constants";
import type { Activity } from "@/features/activity/model/activity.types";
import type { LucideIcon } from "lucide-react";

export type ActivityStatusTone = "success" | "danger" | "muted";

function normalizeToken(value: string): string {
  return value.trim().toLowerCase().replace(/[\s_-]+/g, "");
}

export function formatActivityChainDateLabel(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map((part) => Number(part));
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** Day split so the timeline rail can align on the month’s first letter. */
export type ActivityChainDateBadgeParts = {
  tensDigit: string;
  unitsDigit: string;
  monthYearLabel: string;
};

export function parseActivityChainDateBadgeParts(
  isoDate: string
): ActivityChainDateBadgeParts {
  const label = formatActivityChainDateLabel(isoDate);
  const match = /^(\d{1,2})\s+(.+)$/.exec(label.trim());
  if (!match) {
    return { tensDigit: "", unitsDigit: "", monthYearLabel: label };
  }
  const day = match[1]!;
  const monthYearLabel = match[2]!.trim();
  if (day.length === 1) {
    return { tensDigit: "", unitsDigit: day, monthYearLabel };
  }
  return {
    tensDigit: day[0]!,
    unitsDigit: day[1]!,
    monthYearLabel,
  };
}

export function formatActivityTimeLabel(wireTime: string): string {
  const match = /^(\d{1,2}):(\d{2})/.exec(wireTime.trim());
  if (!match) return wireTime;
  const hours = Number(match[1]);
  const minutes = match[2];
  if (Number.isNaN(hours)) return wireTime;
  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

function isFollowUpActivity(activity: Pick<Activity, "type">): boolean {
  const token = normalizeToken(activity.type);
  return token === "followup" || token === "scheduledfollowup";
}

/** Scheduled follow-ups can be marked Success / Failure from the timeline. */
export function activityFollowUpAwaitingOutcome(
  activity: Pick<Activity, "type" | "status">
): boolean {
  if (!isFollowUpActivity(activity)) return false;
  const token = normalizeToken(activity.status);
  return token === "scheduled";
}

export function formatActivityStatusLabel(status: string): string {
  const token = normalizeToken(status);
  if (token === "success") return "Success";
  if (token === "failure") return "Failure";
  if (token === "scheduled") return "Scheduled";
  return status.trim() || "—";
}

export function activityStatusTone(status: string): ActivityStatusTone {
  const token = normalizeToken(status);
  if (token === "success") return "success";
  if (token === "failure") return "danger";
  return "muted";
}

function activityStatusIsSuccess(status: string): boolean {
  return normalizeToken(status) === "success";
}

function activityStatusIsFailure(status: string): boolean {
  return normalizeToken(status) === "failure";
}

/** Success / failure modal text stored in `reason` after outcome is logged. */
export function activityFollowUpOutcomeMessage(
  activity: Pick<Activity, "type" | "status" | "reason">
): string | null {
  if (!isFollowUpActivity(activity)) return null;
  if (activityFollowUpAwaitingOutcome(activity)) return null;
  if (
    !activityStatusIsSuccess(activity.status) &&
    !activityStatusIsFailure(activity.status)
  ) {
    return null;
  }
  return activity.reason?.trim() || null;
}

/** Only follow-ups show Scheduled / Success / Failure in the timeline header. */
export function activityShowsTimelineStatus(
  activity: Pick<Activity, "type">
): boolean {
  return isFollowUpActivity(activity);
}

export function formatActivityKindLabel(
  activity: Pick<Activity, "type" | "via">
): string {
  const via = activityViaDisplayLabel(activity.via);
  if (isFollowUpActivity(activity)) return `Follow-up via ${via}`;
  return `Interaction via ${via}`;
}

export function activityChainStageLabel(
  activity: Pick<Activity, "type" | "status" | "reason">,
  documentStageLabel: string | null
): string | null {
  const docStage = documentStageLabel?.trim() || null;
  if (activityFollowUpOutcomeMessage(activity)) return docStage;
  const reason = activity.reason?.trim();
  if (!isFollowUpActivity(activity)) return reason || docStage;
  if (activityFollowUpAwaitingOutcome(activity)) return reason || docStage;
  return docStage;
}

export type ActivityChainActorView = {
  imageUrl: string | null;
  initials: string;
  /** Full name when known; otherwise use `username` in the UI. */
  displayName: string | null;
  username: string;
};

export function activityChainActorAriaLabel(
  actor: ActivityChainActorView
): string {
  return actor.displayName?.trim() ?? actor.username;
}

export type ActivityChainItemView = {
  id: string;
  kindLabel: string;
  stageLabel: string | null;
  statusLabel: string;
  statusTone: ActivityStatusTone;
  icon: LucideIcon;
  body: string;
  outcome: string | null;
  remarks: string | null;
  metaRight: string;
  actor: ActivityChainActorView | null;
  canLogOutcome: boolean;
  showStatus: boolean;
  /** Summary line under the header (scheduled follow-ups only). */
  showBody: boolean;
};

export function activityToChainItemView(
  activity: Activity,
  actor: ActivityChainActorView | null = null,
  options?: { documentStageLabel?: string | null }
): ActivityChainItemView {
  const documentStageLabel = options?.documentStageLabel ?? null;
  const isFollowUp = isFollowUpActivity(activity);
  const kindLabel = formatActivityKindLabel(activity);
  const icon = isFollowUp
    ? ACTIVITY_CHAIN_KIND_ICON.followUp
    : ACTIVITY_CHAIN_KIND_ICON.interaction;

  const viaLabel = activity.via.trim();
  const outcome = activityFollowUpOutcomeMessage(activity);
  const scheduledStage =
    activity.reason?.trim() || activity.documentNumber?.trim() || null;
  const resolvedStage = activity.documentNumber?.trim() || null;

  let body: string;
  if (isFollowUpActivity(activity)) {
    if (activityFollowUpAwaitingOutcome(activity)) {
      body = scheduledStage
        ? `Scheduled via ${viaLabel} at ${scheduledStage}`
        : `Scheduled follow-up via ${viaLabel}`;
    } else if (resolvedStage) {
      body = `Follow-up via ${viaLabel} at ${resolvedStage}`;
    } else {
      body = `Follow-up via ${viaLabel}`;
    }
  } else if (scheduledStage) {
    body = `${viaLabel} at ${scheduledStage}`;
  } else {
    body = `${viaLabel} interaction logged`;
  }

  const timeLabel = formatActivityTimeLabel(activity.time);
  const metaRight = isFollowUpActivity(activity)
    ? activityFollowUpAwaitingOutcome(activity)
      ? `Due ${timeLabel}`
      : timeLabel
    : timeLabel;

  const showStatus = activityShowsTimelineStatus(activity);
  const showBody =
    isFollowUpActivity(activity) && activityFollowUpAwaitingOutcome(activity);

  return {
    id: activity.id,
    kindLabel,
    stageLabel: activityChainStageLabel(activity, documentStageLabel),
    statusLabel: showStatus ? formatActivityStatusLabel(activity.status) : "",
    statusTone: activityStatusTone(activity.status),
    icon,
    body,
    outcome,
    remarks: activity.remarks?.trim() || null,
    metaRight,
    actor,
    canLogOutcome: activityFollowUpAwaitingOutcome(activity),
    showStatus,
    showBody,
  };
}

export type ActivityChainDateGroup = {
  dateKey: string;
  dateLabel: string;
  items: ActivityChainItemView[];
};

export function groupActivitiesForChain(
  activities: Activity[],
  options?: {
    defaultActor?: ActivityChainActorView | null;
    documentStageLabel?: string | null;
  }
): ActivityChainDateGroup[] {
  const actor = options?.defaultActor ?? null;
  const documentStageLabel = options?.documentStageLabel ?? null;
  const sorted = [...activities].sort((a, b) => {
    const dateCmp = b.date.localeCompare(a.date);
    if (dateCmp !== 0) return dateCmp;
    return b.time.localeCompare(a.time);
  });

  const map = new Map<string, ActivityChainItemView[]>();
  for (const activity of sorted) {
    const key = activity.date;
    const list = map.get(key) ?? [];
    list.push(
      activityToChainItemView(activity, actor, { documentStageLabel })
    );
    map.set(key, list);
  }

  return [...map.entries()].map(([dateKey, items]) => ({
    dateKey,
    dateLabel: formatActivityChainDateLabel(dateKey),
    items,
  }));
}

export function defaultActivityCreatePayload(input: {
  via: string;
  date: string;
  time: string;
  remarks: string;
  referenceId: string;
  documentNumber: string | null;
  stageLabel: string | null;
  mode: "follow_up" | "interaction";
}): import("@/features/activity/model/activity.types").ActivityCreateRequest {
  if (input.mode === "follow_up") {
    return {
      via: input.via,
      date: input.date,
      time: input.time,
      remarks: input.remarks,
      type: ACTIVITY_WIRE_TYPE.followUp,
      status: ACTIVITY_WIRE_STATUS.scheduled,
      reference_id: input.referenceId,
      document_number: input.documentNumber,
      reason: input.stageLabel,
    };
  }
  return {
    via: input.via,
    date: input.date,
    time: input.time,
    remarks: input.remarks,
    type: ACTIVITY_WIRE_TYPE.interaction,
    status: ACTIVITY_WIRE_STATUS.success,
    reference_id: input.referenceId,
    document_number: input.documentNumber,
    reason: input.stageLabel,
  };
}