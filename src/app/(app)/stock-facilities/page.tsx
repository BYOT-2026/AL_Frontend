import { FacilitiesPageClient } from "@/features/facility";

/** Permission-gated client UI (`facilities.manage`). */
export const instant = false;

export default function StockFacilitiesPage() {
  return <FacilitiesPageClient />;
}