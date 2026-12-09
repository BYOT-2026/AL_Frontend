/**
 * Presentation row for the Users table until the IAM users-list API is contracted.
 *
 * Assumptions (aligned with existing profile fields only):
 * - `id` — stable row key from the future API
 * - `username` — account login name
 * - `firstName` / `lastName` — optional display names
 */
export type UserListItem = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
};
