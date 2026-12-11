import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import type { InventoryListStatusView } from "@/features/inventory/model/inventory-page-url";
import { parseMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";

export function inventoryItemMatchesStatusView(
  item: InventoryItem,
  statusView: InventoryListStatusView
): boolean {
  if (statusView === "all") return true;
  const raw = item.status?.trim().toLowerCase() ?? "";
  if (raw === "disabled" || raw === "inactive") {
    return statusView === "disabled";
  }
  if (raw === "active") {
    return statusView === "active";
  }
  return statusView === "active";
}