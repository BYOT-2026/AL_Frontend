import { SuppliersPageClient } from "@/features/supplier";

/** Permission-gated client UI (`suppliers.manage`); skip instant-nav validation. */
export const instant = false;

export default function BuyingSuppliersPage() {
  return <SuppliersPageClient />;
}