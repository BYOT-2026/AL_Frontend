import { z } from "zod";
import { LOGIN_API } from "@/features/dashboard/api/endpoints";
import { apiIdSchema } from "@/lib/api/id";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import type { components } from "@/lib/api-types";

export const RECENT_LOGIN_COUNT = 20;
const pageSize = 100;
type LoginLog = components["schemas"]["LoginLogResponse"];
type RecentLogin = Pick<LoginLog, "id" | "logged_in_at" | "geo_place">;

const pageSchema = z.object({
  total: z.number().int().nonnegative(),
  items: z.array(
    z.object({
      id: apiIdSchema,
      logged_in_at: z.iso.datetime({ offset: true }),
      geo_place: z.string().nullable(),
      result: z.string(),
    })
  ),
});

export async function listRecentLogins(
  userId: string,
  signal?: AbortSignal
): Promise<RecentLogin[]> {
  const api = createAppApiClient();
  const logins: RecentLogin[] = [];
  let offset = 0;
  while (logins.length < RECENT_LOGIN_COUNT) {
    const { data } = await api.get<unknown>(LOGIN_API.list, {
      query: { user_id: userId, limit: pageSize, offset },
      signal,
    });
    const parsed = pageSchema.safeParse(data);
    if (!parsed.success) {
      throw createApiError({
        category: "unexpected",
        message: "Could not read login history.",
        retryable: false,
      });
    }

    const { items, total } = parsed.data;
    for (const { id, logged_in_at, geo_place, result } of items) {
      if (result === "success") logins.push({ id, logged_in_at, geo_place });
    }
    offset += items.length;
    if (items.length === 0 || offset >= total) break;
  }
  return logins.slice(0, RECENT_LOGIN_COUNT);
}
