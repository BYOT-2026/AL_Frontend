import { ItemsPageClient } from "@/features/item";

/** Client list UI; skip instant-nav validation. */
export const instant = false;

export default function StockItemsPage() {
  return <ItemsPageClient />;
}