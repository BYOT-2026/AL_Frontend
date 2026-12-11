import { LeadsPageClient } from "@/features/lead";

/** Client list UI; skip instant-nav validation. */
export const instant = false;

export default function CrmLeadsPage() {
  return <LeadsPageClient />;
}