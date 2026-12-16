import {
  listActivities,
  type ListActivitiesParams,
} from "@/features/activity/api/list-activities";
import { ACTIVITY_WIRE_TYPE } from "@/features/activity/model/activity.constants";
import { activityFollowUpAwaitingOutcome } from "@/features/activity/model/activity-display";
import type {
  Activity,
  ActivityListResult,
} from "@/features/activity/model/activity.types";

const NOTIFICATION_LIST_LIMIT = 100;

function sortActivitiesForNotifications(items: Activity[]): Activity[] {
  return [...items].sort((a, b) => {
    const aKey = `${a.date}T${a.time}`;
    const bKey = `${b.date}T${b.time}`;
    return bKey.localeCompare(aKey) || b.id.localeCompare(a.id);
  });
}

/** Pending (scheduled) follow-ups company-wide for the notifications bell. */
export async function listActivitiesForNotifications(
  params: Pick<ListActivitiesParams, "limit" | "offset"> = {}
): Promise<ActivityListResult> {
  const limit = params.limit ?? NOTIFICATION_LIST_LIMIT;
  const offset = params.offset ?? 0;

  const followUps = await listActivities({
    type: ACTIVITY_WIRE_TYPE.followUp,
    limit,
    offset,
  });

  const items = sortActivitiesForNotifications(
    followUps.items.filter(activityFollowUpAwaitingOutcome)
  );

  return {
    items,
    limit,
    offset,
    total: items.length,
  };
}