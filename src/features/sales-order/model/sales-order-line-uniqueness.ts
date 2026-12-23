import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import {
  duplicateDocumentLineItemMessage,
  filterDocumentLineItemGroups,
  takenDocumentLineItemIds,
} from "@/lib/document-line-uniqueness";

const DUPLICATE_ITEM_MESSAGE =
  "Each item can appear only once on a sales order.";

export function salesOrderTakenItemIds(
  existingItemIds: readonly string[],
  draftItemIds: readonly string[],
  currentItemId = ""
): Set<string> {
  return takenDocumentLineItemIds(existingItemIds, draftItemIds, currentItemId);
}

export function filterSalesOrderItemGroups(
  groups: readonly ItemComboboxGroup[],
  takenIds: ReadonlySet<string>,
  currentItemId = ""
): ItemComboboxGroup[] {
  return filterDocumentLineItemGroups(groups, takenIds, currentItemId);
}

export function salesOrderDuplicateItemMessage(
  itemIds: readonly string[]
): string | null {
  return duplicateDocumentLineItemMessage(itemIds, DUPLICATE_ITEM_MESSAGE);
}
