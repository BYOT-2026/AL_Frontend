import { ROLES_ENDPOINTS } from "@/features/roles/api/endpoints";
import { normalizeRole } from "@/features/roles/types/role-api.types";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import {
  roleMutationResponseSchema,
  rolePermissionsUpdateSchema,
} from "@/features/roles/types/role-mutation.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

/**
 * PUT /api/v1/roles/{role_id}/permissions — replace role permission keys.
 */
export async function updateRolePermissionsById(
  roleId: string,
  permissions: string[]
): Promise<RoleApiItem> {
  const payload = rolePermissionsUpdateSchema.parse({ permissions });
  const api = createAppApiClient();
  const { data } = await api.put<unknown>(
    ROLES_ENDPOINTS.permissions(roleId),
    payload
  );

  const parsed = roleMutationResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message:
        "Role permissions update succeeded but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeRole(parsed.data);
}