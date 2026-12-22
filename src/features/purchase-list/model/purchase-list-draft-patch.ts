import type { PurchaseListItem } from "@/features/purchase-list/model/purchase-list.types";

export type PurchaseListDraftFieldPatch = {
  itemId?: string;
  requestedQty?: string;
  plant?: string;
};

export function mergePurchaseListDraftPatch(
  current: PurchaseListDraftFieldPatch | undefined,
  patch: PurchaseListDraftFieldPatch
): PurchaseListDraftFieldPatch {
  return { ...current, ...patch };
}

export function applyPurchaseListDraftOverlay(
  items: readonly PurchaseListItem[],
  pendingById: ReadonlyMap<string, PurchaseListDraftFieldPatch>
): PurchaseListItem[] {
  if (pendingById.size === 0) return [...items];
  return items.map((row) => {
    const patch = pendingById.get(row.id);
    if (!patch) return row;
    return {
      ...row,
      ...(patch.itemId !== undefined ? { itemId: patch.itemId } : {}),
      ...(patch.requestedQty !== undefined
        ? { requestedQty: patch.requestedQty }
        : {}),
      ...(patch.plant !== undefined ? { plant: patch.plant } : {}),
    };
  });
}

/** API patch body for fields that differ from the last loaded server row. */
export function purchaseListDraftPatchForApi(
  row: PurchaseListItem,
  patch: PurchaseListDraftFieldPatch
): PurchaseListDraftFieldPatch | null {
  const wire: PurchaseListDraftFieldPatch = {};
  if (patch.itemId !== undefined && patch.itemId !== row.itemId) {
    wire.itemId = patch.itemId;
  }
  if (
    patch.requestedQty !== undefined &&
    patch.requestedQty.trim() !== row.requestedQty.trim()
  ) {
    wire.requestedQty = patch.requestedQty.trim();
  }
  if (patch.plant !== undefined && patch.plant.trim() !== row.plant.trim()) {
    wire.plant = patch.plant.trim();
  }
  return Object.keys(wire).length > 0 ? wire : null;
}

export function purchaseListDraftHasPendingChanges(
  items: readonly PurchaseListItem[],
  pendingById: ReadonlyMap<string, PurchaseListDraftFieldPatch>
): boolean {
  for (const [id, patch] of pendingById) {
    const row = items.find((entry) => entry.id === id);
    if (row && purchaseListDraftPatchForApi(row, patch)) return true;
  }
  return false;
}