import { z } from "zod";

import { USERS_ENDPOINTS } from "@/features/users/api/endpoints";
import type { ListUsersQuery } from "@/features/users/types/user-list.types";
import { listUsersQuerySchema } from "@/features/users/types/user-list.types";
import {
  normalizeUserProfile,
  userProfileDtoSchema,
  type UserProfile,
} from "@/features/users/types/user-profile.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

const userListResponseDtoSchema = z.object({
  items: z.array(userProfileDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export type UserListPage = {
  items: UserProfile[];
  limit: number;
  offset: number;
  total: number;
};

/**
 * GET /api/v1/users — paginated list with optional filters.
 */
export async function listUsers(
  query: ListUsersQuery = {}
): Promise<UserListPage> {
  const params = listUsersQuerySchema.parse(query);
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(USERS_ENDPOINTS.list, {
    query: {
      ...(params.limit !== undefined ? { limit: params.limit } : {}),
      ...(params.offset !== undefined ? { offset: params.offset } : {}),
      ...(params.status ? { status: params.status } : {}),
      ...(params.role ? { role: params.role } : {}),
    },
  });

  const parsed = userListResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Users list payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return {
    items: parsed.data.items.map(normalizeUserProfile),
    limit: parsed.data.limit,
    offset: parsed.data.offset,
    total: parsed.data.total,
  };
}