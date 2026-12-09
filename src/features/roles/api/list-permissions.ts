import { PERMISSIONS_ENDPOINTS } from "@/features/roles/api/permissions-endpoints";
import { parsePermissionListResponse } from "@/features/roles/types/permission-api.types";
import type { PermissionItem } from "@/features/roles/types/permission-api.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function listPermissions(): Promise<PermissionItem[]> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(PERMISSIONS_ENDPOINTS.list);
  try {
    return parsePermissionListResponse(data);
  } catch (cause) {
    throw createApiError({
      category: "unexpected",
      message: "Permissions list payload was unexpected",
      retryable: false,
      cause: { data, cause },
    });
  }
}