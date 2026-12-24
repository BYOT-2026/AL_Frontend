import { LOGIN_API } from "@/features/dashboard/api/endpoints";
import {
  firstDailyLoginListResponseSchema,
  normalizeFirstDailyLoginDay,
  type FirstDailyLoginDay,
} from "@/features/dashboard/model/first-daily-login.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function listFirstDailyLogins(
  date?: string
): Promise<FirstDailyLoginDay> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(LOGIN_API.firstDaily, {
    query: date ? { date } : undefined,
  });
  const parsed = firstDailyLoginListResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "First daily login payload was unexpected",
      retryable: false,
      cause: { issues: parsed.error.issues },
    });
  }
  return normalizeFirstDailyLoginDay(parsed.data);
}
