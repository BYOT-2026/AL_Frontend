/** App routes for Configuration module screens (hyphenated, not nested paths). */
export const CONFIGURATION_USERS_ROUTE = "/configuration-users";
export const CONFIGURATION_ROLES_ROUTE = "/configuration-roles";
export const CONFIGURATION_SETTINGS_ROUTE = "/configuration-settings";

export function isConfigurationAppRoute(pathname: string): boolean {
  return (
    pathname === CONFIGURATION_USERS_ROUTE ||
    pathname.startsWith(`${CONFIGURATION_USERS_ROUTE}/`) ||
    pathname === CONFIGURATION_ROLES_ROUTE ||
    pathname.startsWith(`${CONFIGURATION_ROLES_ROUTE}/`) ||
    pathname === CONFIGURATION_SETTINGS_ROUTE ||
    pathname.startsWith(`${CONFIGURATION_SETTINGS_ROUTE}/`)
  );
}