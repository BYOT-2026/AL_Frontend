export const RETURN_DUPLICATE_ITEM_FACILITY_MESSAGE =
  "Each item can be returned to a facility only once.";

export type ReturnPairLine = {
  itemId: string;
  facilityId: string;
};

export function returnLinePairKey(itemId: string, facilityId: string): string {
  return `${itemId.trim()}\0${facilityId.trim()}`;
}

export function resolveReturnPair(
  line: ReturnPairLine,
  defaultItemId: string,
  defaultFacilityId: string
): ReturnPairLine {
  return {
    itemId: line.itemId || defaultItemId,
    facilityId: line.facilityId || defaultFacilityId,
  };
}

export function takenReturnPairKeys(
  lines: readonly ReturnPairLine[],
  defaultItemId: string,
  defaultFacilityId: string,
  currentKey = ""
): Set<string> {
  const taken = new Set<string>();
  for (const line of lines) {
    const pair = resolveReturnPair(line, defaultItemId, defaultFacilityId);
    if (pair.itemId && pair.facilityId)
      taken.add(returnLinePairKey(pair.itemId, pair.facilityId));
  }
  if (currentKey) taken.delete(currentKey);
  return taken;
}

export function openReturnFacilities(
  itemId: string,
  facilityIds: readonly string[],
  taken: ReadonlySet<string>,
  currentFacilityId = ""
): string[] {
  return facilityIds.filter((facilityId) => {
    const key = returnLinePairKey(itemId, facilityId);
    return facilityId === currentFacilityId || !taken.has(key);
  });
}

export function openReturnItems(
  itemIds: readonly string[],
  facilityIds: readonly string[],
  taken: ReadonlySet<string>,
  currentItemId = ""
): string[] {
  return itemIds.filter(
    (itemId) =>
      itemId === currentItemId ||
      openReturnFacilities(itemId, facilityIds, taken).length > 0
  );
}

export function nextOpenReturnPair(
  itemIds: readonly string[],
  facilityIds: readonly string[],
  taken: ReadonlySet<string>
): ReturnPairLine | null {
  for (const itemId of itemIds) {
    for (const facilityId of facilityIds) {
      if (!taken.has(returnLinePairKey(itemId, facilityId)))
        return { itemId, facilityId };
    }
  }
  return null;
}

export function duplicateReturnLineMessage(
  lines: readonly ReturnPairLine[],
  defaultItemId: string,
  defaultFacilityId: string
): string | null {
  const seen = new Set<string>();
  for (const line of lines) {
    const pair = resolveReturnPair(line, defaultItemId, defaultFacilityId);
    if (!pair.itemId || !pair.facilityId) continue;
    const key = returnLinePairKey(pair.itemId, pair.facilityId);
    if (seen.has(key)) return RETURN_DUPLICATE_ITEM_FACILITY_MESSAGE;
    seen.add(key);
  }
  return null;
}
