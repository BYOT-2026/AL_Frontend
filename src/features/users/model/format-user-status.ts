export type UserAccountStatus = "active" | "disabled";

/** Normalize wire / legacy values for filters and display. */
export function parseUserAccountStatus(status: string): UserAccountStatus {
  const normalized = status.trim().toLowerCase();
  if (normalized === "disabled" || normalized === "inactive") {
    return "disabled";
  }
  return "active";
}

/** Status column search — exact tokens only (`active`, `disabled`, `inactive`). */
export function userStatusMatchesSearchToken(
  userStatus: string,
  token: string
): boolean {
  const account = parseUserAccountStatus(userStatus);
  if (token === "inactive" || token === "disabled") {
    return account === "disabled";
  }
  if (token === "active") {
    return account === "active";
  }
  return false;
}

/** Display labels for wire values `active` | `disabled` (API / forms). */
export function formatUserStatus(status: string): string {
  return parseUserAccountStatus(status) === "disabled" ? "Disabled" : "Active";
}