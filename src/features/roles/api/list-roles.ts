import { ROLES_ENDPOINTS } from "@/features/roles/api/endpoints";
import {
  parseRoleListResponse,
  type RoleApiItem,
} from "@/features/roles/types/role-api.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

/**
 * GET /api/v1/roles — options for create-user role selector.
 */
export async function listRoles(): Promise<RoleApiItem[]> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(ROLES_ENDPOINTS.list);

  try {
    return parseRoleListResponse(data);
  } catch (cause) {
    throw createApiError({
      category: "unexpected",
      message: "Roles list payload was unexpected",
      retryable: false,
      cause: { data, cause },
    });
  }
}