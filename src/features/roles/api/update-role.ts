import { ROLES_ENDPOINTS } from "@/features/roles/api/endpoints";
import { normalizeRole } from "@/features/roles/types/role-api.types";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import {
  roleMutationResponseSchema,
  updateRoleRequestSchema,
  type UpdateRoleRequest,
} from "@/features/roles/types/role-mutation.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function updateRoleById(
  roleId: string,
  patch: UpdateRoleRequest
): Promise<RoleApiItem> {
  const payload = updateRoleRequestSchema.parse(patch);
  const api = createAppApiClient();
  const { data } = await api.request<unknown>({
    method: "PATCH",
    path: ROLES_ENDPOINTS.byId(roleId),
    body: payload,
    headers: { "Content-Type": "application/json;charset=UTF-8" },
  });

  const parsed = roleMutationResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Role update succeeded but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeRole(parsed.data);
}