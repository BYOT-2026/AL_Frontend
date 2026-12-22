import type { ItemComboboxGroup } from "@/components/erp/item-combobox";

const DUPLICATE_ITEM_MESSAGE =
  "Each item can appear only once on a sales order.";

function normalizeItemId(itemId: string): string {
  return itemId.trim();
}

export function salesOrderTakenItemIds(
  existingItemIds: readonly string[],
  draftItemIds: readonly string[],
  currentItemId = ""
): Set<string> {
  const taken = new Set<string>();
  for (const itemId of [...existingItemIds, ...draftItemIds]) {
    const id = normalizeItemId(itemId);
    if (id) taken.add(id);
  }
  const current = normalizeItemId(currentItemId);
  if (current) taken.delete(current);
  return taken;
}

export function filterSalesOrderItemGroups(
  groups: readonly ItemComboboxGroup[],
  takenIds: ReadonlySet<string>,
  currentItemId = ""
): ItemComboboxGroup[] {
  const current = normalizeItemId(currentItemId);
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => item.id === current || !takenIds.has(item.id)
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export function salesOrderDuplicateItemMessage(
  itemIds: readonly string[]
): string | null {
  const seen = new Set<string>();
  for (const itemId of itemIds) {
    const id = normalizeItemId(itemId);
    if (!id) continue;
    if (seen.has(id)) return DUPLICATE_ITEM_MESSAGE;
    seen.add(id);
  }
  return null;
}
