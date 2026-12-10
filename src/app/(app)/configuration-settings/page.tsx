import { ConfigurationSettingsScreen } from "@/features/configuration";

/** Client settings UI under the authenticated app shell; skip instant-nav validation. */
export const instant = false;

export default function ConfigurationSettingsPage() {
  return <ConfigurationSettingsScreen />;
}