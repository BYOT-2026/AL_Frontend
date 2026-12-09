/**
 * Users table row — mapped from GET /api/v1/users items.
 */
export type UserListItem = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  phone: string | null;
};