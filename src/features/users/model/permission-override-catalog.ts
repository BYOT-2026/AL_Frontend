import type { PermissionItem } from "@/features/roles/types/permission-api.types";

/** Catalogue for grant/revoke UI when GET /permissions is unavailable. */
export function permissionOverrideCatalog(
  catalog: readonly PermissionItem[] | undefined,
  rolePermissionKeys: readonly string[],
  extraKeys: readonly string[] = []
): PermissionItem[] {
  if (catalog && catalog.length > 0) {
    return [...catalog];
  }
  const keys = new Set<string>([...rolePermissionKeys, ...extraKeys]);
  return [...keys]
    .sort()
    .map((key) => ({ key, description: "", isVisible: true }));
}