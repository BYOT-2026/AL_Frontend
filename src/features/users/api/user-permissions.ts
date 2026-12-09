import { USERS_ENDPOINTS } from "@/features/users/api/endpoints";
import {
  normalizeUserPermissions,
  userPermissionsDtoSchema,
  userPermissionsUpdateSchema,
  type UserPermissions,
} from "@/features/users/types/user-permissions.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function getUserPermissions(
  userId: string
): Promise<UserPermissions> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(USERS_ENDPOINTS.permissions(userId));
  const parsed = userPermissionsDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "User permissions payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return normalizeUserPermissions(parsed.data);
}

export async function updateUserPermissions(
  userId: string,
  body: { grants: string[]; revokes: string[] }
): Promise<UserPermissions> {
  const payload = userPermissionsUpdateSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.put<unknown>(
    USERS_ENDPOINTS.permissions(userId),
    payload
  );
  const parsed = userPermissionsDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "User permissions update payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return normalizeUserPermissions(parsed.data);
}