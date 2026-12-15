import type { PermissionItem } from "@/features/roles/types/permission-api.types";
import { haystackMatchesListSearch } from "@/lib/search/list-haystack-search";

export type PermissionModuleGroup = {
  moduleId: string;
  label: string;
  items: PermissionItem[];
};

export function permissionModuleId(key: string): string {
  const dot = key.indexOf(".");
  return dot === -1 ? key : key.slice(0, dot);
}

export function formatPermissionModuleLabel(moduleId: string): string {
  return moduleId
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function groupPermissionsByModule(
  permissions: PermissionItem[]
): PermissionModuleGroup[] {
  const byModule = new Map<string, PermissionItem[]>();

  for (const item of permissions) {
    const moduleId = permissionModuleId(item.key);
    const list = byModule.get(moduleId) ?? [];
    list.push(item);
    byModule.set(moduleId, list);
  }

  return [...byModule.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([moduleId, items]) => ({
      moduleId,
      label: formatPermissionModuleLabel(moduleId),
      items: [...items].sort((a, b) => a.key.localeCompare(b.key)),
    }));
}

function permissionMatchesSearch(item: PermissionItem, query: string): boolean {
  const haystack = `${item.key} ${item.description}`;
  return haystackMatchesListSearch(haystack, query);
}

export function filterPermissionModuleGroups(
  groups: PermissionModuleGroup[],
  options: { search?: string; moduleId?: string | null }
): PermissionModuleGroup[] {
  const search = options.search?.trim().toLowerCase() ?? "";
  const moduleFilter =
    options.moduleId && options.moduleId !== "all" ? options.moduleId : null;

  return groups
    .filter((group) => !moduleFilter || group.moduleId === moduleFilter)
    .map((group) => ({
      ...group,
      items: search
        ? group.items.filter((item) => permissionMatchesSearch(item, search))
        : group.items,
    }))
    .filter((group) => group.items.length > 0);
}

export function togglePermissionKeys(
  current: string[],
  key: string,
  checked: boolean
): string[] {
  if (checked) {
    return current.includes(key) ? current : [...current, key];
  }
  return current.filter((value) => value !== key);
}

export function toggleModulePermissionKeys(
  current: string[],
  moduleKeys: string[],
  checked: boolean
): string[] {
  if (checked) {
    return [...new Set([...current, ...moduleKeys])];
  }
  const moduleSet = new Set(moduleKeys);
  return current.filter((key) => !moduleSet.has(key));
}

export function moduleSelectionState(
  selected: string[],
  moduleKeys: string[]
): "none" | "some" | "all" {
  if (moduleKeys.length === 0) return "none";
  const selectedCount = moduleKeys.filter((key) => selected.includes(key)).length;
  if (selectedCount === 0) return "none";
  if (selectedCount === moduleKeys.length) return "all";
  return "some";
}