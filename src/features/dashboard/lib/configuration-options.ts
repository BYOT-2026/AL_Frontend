import type { LucideIcon } from "lucide-react";
import { Settings, Shield, Users } from "lucide-react";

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
