import { ACTIVITY_API } from "@/features/activity/api/endpoints";
import {
  activityCreateRequestSchema,
  activityResponseDtoSchema,
  normalizeActivity,
  type Activity,
  type ActivityCreateRequest,
} from "@/features/activity/model/activity.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createActivity(
  body: ActivityCreateRequest
): Promise<Activity> {
  const payload = activityCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(ACTIVITY_API.create, payload);

  const parsed = activityResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Activity was created but the response was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeActivity(parsed.data);
}