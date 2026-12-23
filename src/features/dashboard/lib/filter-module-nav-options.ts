import type { ModuleNavOption } from "@/features/dashboard/lib/module-nav-options";
import type { PermissionKey } from "@/lib/permissions";

/** Hides module flyout entries the signed-in user cannot use (mirrors app page registry filtering). */
export function filterModuleNavOptionsForUser(
  options: readonly ModuleNavOption[],
  hasPermission: (key: PermissionKey) => boolean
): ModuleNavOption[] {
  return options.filter((option) => {
    if (option.anyPermission?.length) {
      return option.anyPermission.some((key) => hasPermission(key));
    }
    return !option.permission || hasPermission(option.permission);
  });
}
