/** Shared empty-state avatar fill — blue in light, white in dark. */
export const avatarEmptyClassName =
  "bg-primary text-primary-foreground dark:bg-white dark:text-zinc-900";

/**
 * Hover label for account avatars: full name when both parts are set,
 * otherwise the account username.
 */
export function avatarHoverLabel(
  username: string,
  firstName = "",
  lastName = ""
): string {
  const first = firstName.trim();
  const last = lastName.trim();
  if (first && last) return `${first} ${last}`;
  return username;
}

export function initialsFromUsername(username: string): string {
  const trimmed = username.trim();
  if (!trimmed) return "?";
  if (trimmed.length === 1) return trimmed.toUpperCase();
  return trimmed.slice(0, 2).toUpperCase();
}

export function initialsFromName(
  firstName: string,
  lastName: string,
  fallback: string
): string {
  const first = firstName.trim().charAt(0);
  const last = lastName.trim().charAt(0);
  const pair = `${first}${last}`.toUpperCase();
  return pair || fallback;
}

/** Initials for avatars: name letters when present, else username. */
export function resolveAvatarInitials(
  username: string,
  firstName = "",
  lastName = ""
): string {
  return initialsFromName(
    firstName,
    lastName,
    initialsFromUsername(username)
  );
}
