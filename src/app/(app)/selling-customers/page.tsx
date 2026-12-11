import { CustomersPageClient } from "@/features/customer";

/** Client list UI (session-gated queries); skip instant-nav validation. */
export const instant = false;

export default function SellingCustomersPage() {
  return <CustomersPageClient />;
}