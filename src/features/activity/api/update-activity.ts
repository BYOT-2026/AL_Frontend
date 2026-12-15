import { ACTIVITY_API } from "@/features/activity/api/endpoints";
import {
  activityResponseDtoSchema,
  activityUpdateRequestSchema,
  normalizeActivity,
  type Activity,
  type ActivityUpdateRequest,
} from "@/features/activity/model/activity.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function updateActivity(
  activityId: string,
  body: ActivityUpdateRequest
): Promise<Activity> {
  const payload = activityUpdateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.request<unknown>({
    method: "PATCH",
    path: ACTIVITY_API.byId(activityId),
    body: payload,
    headers: { "Content-Type": "application/json;charset=UTF-8" },
  });

  const parsed = activityResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Activity was updated but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeActivity(parsed.data);
}