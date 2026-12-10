/** Case-insensitive key for comparing supplier display names in the UI. */
export function supplierNameKey(name: string): string {
  return name.trim().toLocaleLowerCase();
}

export function isSupplierNameTaken(
  name: string,
  existingNames: readonly string[],
  options?: { ignoreName?: string }
): boolean {
  const key = supplierNameKey(name);
  if (!key) return false;

  const ignoreKey = options?.ignoreName ? supplierNameKey(options.ignoreName) : null;

  return existingNames.some((existing) => {
    const existingKey = supplierNameKey(existing);
    if (!existingKey || existingKey === ignoreKey) return false;
    return existingKey === key;
  });
}

export const SUPPLIER_NAME_TAKEN_MESSAGE =
  "A supplier with this name already exists.";