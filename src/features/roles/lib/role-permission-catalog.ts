import type { LucideIcon } from "lucide-react";
import {
  Banknote,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from "lucide-react";

/**
 * Role permission catalog.
 *
 * - Modules = sidebar rail + Configuration (chips).
 * - Categories = named options under a module (ids may be paths; labels are display names).
 * - Subcategories = leaf options under a category (provided later).
 */
export type RolePermissionSubcategory = {
  id: string;
  label: string;
};

export type RolePermissionCategory = {
  /** Stable id (path form for IAM), e.g. `configuration/roles`. */
  id: string;
  /** Display name shown in the UI — not the path. */
  label: string;
  subcategories: readonly RolePermissionSubcategory[];
};

export type RolePermissionModule = {
  id: string;
  label: string;
  icon: LucideIcon;
  categories: readonly RolePermissionCategory[];
};

function category(
  id: string,
  label: string,
  subcategories: readonly RolePermissionSubcategory[] = []
): RolePermissionCategory {
  return { id, label, subcategories };
}

/** Matches `MAIN_NAV_ITEMS` + Configuration gear from the dashboard rail. */
export const ROLE_PERMISSION_MODULES: readonly RolePermissionModule[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, categories: [] },
  { id: "crm", label: "CRM", icon: Users, categories: [] },
  { id: "buying", label: "Buying", icon: ShoppingCart, categories: [] },
  { id: "selling", label: "Selling", icon: Banknote, categories: [] },
  { id: "stock", label: "Stock", icon: Package, categories: [] },
  {
    id: "configuration",
    label: "Configuration",
    icon: Settings,
    categories: [
      category("configuration/user", "User", [
        { id: "users.manage", label: "users.manage" },
      ]),
      category("configuration/roles", "Roles", [
        { id: "roles.manage", label: "roles.manage" },
      ]),
      category("configuration/settings", "Settings"),
    ],
  },
] as const;

export function getModuleById(moduleId: string) {
  return ROLE_PERMISSION_MODULES.find((module) => module.id === moduleId);
}

export function getModuleLabel(moduleId: string): string {
  return getModuleById(moduleId)?.label ?? moduleId;
}

export function getCategoryByPath(path: string) {
  for (const module of ROLE_PERMISSION_MODULES) {
    const entry = module.categories.find((category) => category.id === path);
    if (entry) return entry;
  }
  return undefined;
}

export function getCategoryLabel(path: string): string {
  return getCategoryByPath(path)?.label ?? path;
}
