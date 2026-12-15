import { GrnsPageClient } from "@/features/grn";

/** Permission-gated client UI (`grn.manage`); skip instant-nav validation. */
export const instant = false;

export default function BuyingGrnsPage() {
  return <GrnsPageClient />;
}