/** Case-folded key for brand uniqueness (trimmed, locale-aware lower case). */
export function brandNameKey(name: string): string {
  return name.trim().toLocaleLowerCase();
}

/** UI labels only — API wire stays lowercase via {@link brandNameToWire}. */
export function formatBrandForDisplay(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  return trimmed
    .split(/\s+/)
    .map(
      (word) =>
        word.charAt(0).toLocaleUpperCase() +
        word.slice(1).toLocaleLowerCase()
    )
    .join(" ");
}

/** API `brand` — trimmed, locale lower case, empty → null. UI keeps display casing. */
export function brandNameToWire(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  if (trimmed === "") return null;
  return trimmed.toLocaleLowerCase();
}

/**
 * Wire `brand` when it matches a setting (case-insensitive).
 * Form stores lowercase; labels use {@link formatBrandForDisplay}.
 */
export function resolveCanonicalBrandName(
  knownBrands: readonly string[],
  candidate: string
): string | undefined {
  const trimmed = candidate.trim();
  if (!trimmed) return undefined;
  const key = brandNameKey(trimmed);
  const inList = knownBrands.some((name) => brandNameKey(name) === key);
  return inList ? (brandNameToWire(trimmed) ?? trimmed) : undefined;
}

export function brandNameExistsCaseInsensitive(
  knownBrands: readonly string[],
  candidate: string
): boolean {
  return resolveCanonicalBrandName(knownBrands, candidate) !== undefined;
}

/** Deduplicates by case-insensitive name; earlier entries win (API list first). */
export function mergeBrandNamesUnique(
  apiBrands: readonly string[],
  extraBrands: readonly string[],
  currentValue: string
): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];

  const add = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const key = brandNameKey(trimmed);
    if (seen.has(key)) return;
    seen.add(key);
    merged.push(trimmed);
  };

  for (const name of apiBrands) add(name);
  for (const name of extraBrands) add(name);
  add(currentValue);

  return merged.sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: "base" })
  );
}