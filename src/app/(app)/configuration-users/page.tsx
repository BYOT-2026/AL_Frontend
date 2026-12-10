import { UsersPageClient } from "@/features/users/components/users-page-client";

/** Permission-gated client UI; opt out of instant-nav validation on this route. */
export const instant = false;

export default function ConfigurationUsersPage() {
  return <UsersPageClient />;
}