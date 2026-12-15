import {
  activityFollowUpAwaitingOutcome,
  activityFollowUpOutcomeMessage,
  formatActivityChainDateLabel,
  formatActivityStatusLabel,
  formatActivityTimeLabel,
} from "@/features/activity/model/activity-display";
import {
  activityViaDisplayLabel,
} from "@/features/activity/model/activity.constants";
import type { Activity } from "@/features/activity/model/activity.types";

function normalizeToken(value: string): string {
  return value.trim().toLowerCase().replace(/[\s_-]+/g, "");
}

function isFollowUpActivity(activity: Pick<Activity, "type">): boolean {
  const token = normalizeToken(activity.type);
  return token === "followup" || token === "scheduledfollowup";
}

export function formatActivityNotificationTitle(
  activity: Pick<Activity, "type" | "via" | "status">
): string {
  const via = activityViaDisplayLabel(activity.via);
  if (isFollowUpActivity(activity)) {
    return `${via} Follow-up ${formatActivityStatusLabel(activity.status)}`;
  }
  return `${via} Interaction`;
}

export function formatActivityNotificationDateTime(
  activity: Pick<Activity, "date" | "time">
): string {
  return `${formatActivityChainDateLabel(activity.date)}, ${formatActivityTimeLabel(activity.time)}`;
}

function activitySortMillis(activity: Activity): number {
  const date = activity.date.trim();
  const time = formatActivityTimeLabel(activity.time);
  const parsed = Date.parse(`${date}T${time}:00`);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function activityNotificationStageLabel(
  activity: Pick<Activity, "type" | "status" | "reason" | "documentNumber">
): string | null {
  if (activityFollowUpOutcomeMessage(activity)) {
    return inferStageFromDocumentNumber(activity.documentNumber);
  }
  const reason = activity.reason?.trim();
  if (reason) return reason;
  return inferStageFromDocumentNumber(activity.documentNumber);
}

function inferStageFromDocumentNumber(
  documentNumber: string | null | undefined
): string | null {
  const token = (documentNumber ?? "").trim().toUpperCase();
  if (token.startsWith("ENQ")) return "Enquiry";
  if (token.startsWith("QTN")) return "Quotation";
  return null;
}

export type ActivityNotificationItemView = {
  id: string;
  title: string;
  dateTimeLabel: string;
  remarks: string | null;
  showScheduledMarker: boolean;
};

export type ActivityNotificationGroupView = {
  referenceId: string;
  documentNumber: string;
  stageLabel: string | null;
  followUpCount: number;
  items: ActivityNotificationItemView[];
};

type ActivityNotificationGroupInternal = ActivityNotificationGroupView & {
  sortKey: number;
};

export function groupActivitiesForNotifications(
  activities: Activity[]
): ActivityNotificationGroupView[] {
  const byReference = new Map<string, Activity[]>();
  for (const activity of activities) {
    const key = activity.referenceId.trim();
    if (!key) continue;
    const bucket = byReference.get(key) ?? [];
    bucket.push(activity);
    byReference.set(key, bucket);
  }

  const groups: ActivityNotificationGroupInternal[] = [];

  for (const [referenceId, bucket] of byReference) {
    const sorted = [...bucket].sort(
      (a, b) => activitySortMillis(b) - activitySortMillis(a)
    );
    const head = sorted[0]!;
    const documentNumber =
      head.documentNumber?.trim() ||
      sorted.find((row) => row.documentNumber?.trim())?.documentNumber?.trim() ||
      "—";

    const followUpCount = sorted.filter((row) => isFollowUpActivity(row)).length;

    groups.push({
      referenceId,
      documentNumber,
      stageLabel: activityNotificationStageLabel(head),
      followUpCount,
      items: sorted.map((activity) => ({
        id: activity.id,
        title: formatActivityNotificationTitle(activity),
        dateTimeLabel: formatActivityNotificationDateTime(activity),
        remarks: activity.remarks?.trim() || null,
        showScheduledMarker: activityFollowUpAwaitingOutcome(activity),
      })),
      sortKey: activitySortMillis(head),
    });
  }

  return groups
    .sort((a, b) => b.sortKey - a.sortKey)
    .map(({ sortKey: _sortKey, ...group }) => group);
}

export function formatFollowUpCountLabel(count: number): string {
  if (count === 1) return "1 follow-up";
  return `${count} follow-ups`;
}