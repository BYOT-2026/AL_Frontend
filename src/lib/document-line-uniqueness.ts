import type { ItemComboboxGroup } from "@/components/erp/item-combobox";

function normalizeLineItemId(itemId: string): string {
  return itemId.trim();
}

export function takenDocumentLineItemIds(
  existingItemIds: readonly string[],
  draftItemIds: readonly string[],
  currentItemId = ""
): Set<string> {
  const taken = new Set<string>();
  for (const itemId of [...existingItemIds, ...draftItemIds]) {
    const id = normalizeLineItemId(itemId);
    if (id) taken.add(id);
  }
  const current = normalizeLineItemId(currentItemId);
  if (current) taken.delete(current);
  return taken;
}

export function filterDocumentLineItemGroups(
  groups: readonly ItemComboboxGroup[],
  takenIds: ReadonlySet<string>,
  currentItemId = ""
): ItemComboboxGroup[] {
  const current = normalizeLineItemId(currentItemId);
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => item.id === current || !takenIds.has(item.id)
      ),
    }))
    .filter((group) => group.items.length > 0);
}

export function duplicateDocumentLineItemMessage(
  itemIds: readonly string[],
  message: string
): string | null {
  const seen = new Set<string>();
  for (const itemId of itemIds) {
    const id = normalizeLineItemId(itemId);
    if (!id) continue;
    if (seen.has(id)) return message;
    seen.add(id);
  }
  return null;
}
