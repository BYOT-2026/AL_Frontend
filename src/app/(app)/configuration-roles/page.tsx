import { RolesPageClient } from "@/features/roles/components/roles-page-client";

/** Permission-gated client UI; opt out of instant-nav validation on this route. */
export const instant = false;

export default function RolesPage() {
  return <RolesPageClient />;
}