import { ACTIVITY_API } from "@/features/activity/api/endpoints";
import {
  activityListResponseDtoSchema,
  normalizeActivity,
  type ActivityListResult,
} from "@/features/activity/model/activity.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export type ListActivitiesParams = {
  referenceId?: string;
  type?: string;
  limit?: number;
  offset?: number;
};

export async function listActivities(
  params: ListActivitiesParams = {}
): Promise<ActivityListResult> {
  const api = createAppApiClient();
  const query: Record<string, string | number> = {
    limit: params.limit ?? 100,
    offset: params.offset ?? 0,
  };
  const activityType = params.type?.trim();
  if (activityType) {
    query.type = activityType;
  }
  const referenceId = params.referenceId?.trim();
  if (referenceId) {
    query.reference_id = referenceId;
  }

  const { data } = await api.get<unknown>(ACTIVITY_API.list, { query });

  const parsed = activityListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Activities list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  const items = parsed.data.items.map(normalizeActivity);
  const filtered =
    referenceId && referenceId.length > 0
      ? items.filter((row) => row.referenceId === referenceId)
      : items;

  return {
    items: filtered,
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: referenceId ? filtered.length : parsed.data.total,
  };
}