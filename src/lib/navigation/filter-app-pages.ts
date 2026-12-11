import type { AppPageRegistryEntry } from "@/lib/navigation/app-page-registry";
import type { PermissionKey } from "@/lib/permissions";

export function filterAppPagesForUser(
  pages: readonly AppPageRegistryEntry[],
  hasPermission: (key: PermissionKey) => boolean
): AppPageRegistryEntry[] {
  return pages.filter(
    (page) => !page.permission || hasPermission(page.permission)
  );
}

export function groupAppPages(
  pages: readonly AppPageRegistryEntry[]
): Array<{ group: string; pages: AppPageRegistryEntry[] }> {
  const order: string[] = [];
  const map = new Map<string, AppPageRegistryEntry[]>();

  for (const page of pages) {
    if (!map.has(page.group)) {
      map.set(page.group, []);
      order.push(page.group);
    }
    map.get(page.group)?.push(page);
  }

  return order.map((group) => ({
    group,
    pages: map.get(group) ?? [],
  }));
}