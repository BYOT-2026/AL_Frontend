function normalizeCatalogResourceId(id: string): string {
  return id.trim().toLowerCase();
}

export function toCatalogItemKey(
  kind: "item" | "temp",
  id: string
): string {
  return `${kind}:${normalizeCatalogResourceId(id)}`;
}

export function parseCatalogItemKey(
  value: string
): { kind: "item" | "temp"; id: string } | null {
  const itemMatch = /^item:([\da-f-]{36})$/i.exec(value.trim());
  if (itemMatch) {
    return { kind: "item", id: normalizeCatalogResourceId(itemMatch[1]) };
  }
  const tempMatch = /^temp:([\da-f-]{36})$/i.exec(value.trim());
  if (tempMatch) {
    return { kind: "temp", id: normalizeCatalogResourceId(tempMatch[1]) };
  }
  return null;
}

export function catalogItemKeysEqual(left: string, right: string): boolean {
  return left.trim().toLowerCase() === right.trim().toLowerCase();
}