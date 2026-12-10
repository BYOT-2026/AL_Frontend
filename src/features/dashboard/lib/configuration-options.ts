import type { LucideIcon } from "lucide-react";
import { Settings, Shield, Users } from "lucide-react";

import {
  CONFIGURATION_ROLES_ROUTE,
  CONFIGURATION_SETTINGS_ROUTE,
  CONFIGURATION_USERS_ROUTE,
} from "@/lib/routes/configuration-routes";
import type { PermissionKey } from "@/lib/permissions";

export const CONFIGURATION_OPTION_IDS = [
  "settings",
  "roles",
  "users",
] as const;

export type ConfigurationOptionId =
  (typeof CONFIGURATION_OPTION_IDS)[number];

export type ConfigurationOption = {
  id: ConfigurationOptionId;
  label: string;
  icon: LucideIcon;
};

/** Configuration flyout labels — exact product names. */
export const CONFIGURATION_OPTIONS: ConfigurationOption[] = [
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
  },
  {
    id: "roles",
    label: "Roles",
    icon: Shield,
  },
  {
    id: "users",
    label: "Users",
    icon: Users,
  },
];

/** When set, the configuration flyout item is shown only if the user has the key. */
export const CONFIGURATION_OPTION_PERMISSIONS: Partial<
  Record<ConfigurationOptionId, PermissionKey>
> = {
  roles: "roles.manage",
  users: "users.manage",
};

/** App route for a configuration flyout item (hyphenated module prefix). */
export function hrefForConfigurationOption(
  optionId: ConfigurationOptionId
): string | null {
  switch (optionId) {
    case "users":
      return CONFIGURATION_USERS_ROUTE;
    case "roles":
      return CONFIGURATION_ROLES_ROUTE;
    case "settings":
      return CONFIGURATION_SETTINGS_ROUTE;
    default: {
      const _exhaustive: never = optionId;
      return _exhaustive;
    }
  }
}
