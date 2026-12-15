/** Shared list/table search — whitespace tokens, all must match (AND). */

export function normalizeListSearchQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

export function listSearchTokens(query: string): string[] {
  const normalized = normalizeListSearchQuery(query);
  if (!normalized) return [];
  return normalized.split(" ").filter(Boolean);
}

export function haystackMatchesListSearch(
  haystack: string,
  query: string
): boolean {
  const tokens = listSearchTokens(query);
  if (tokens.length === 0) return true;
  const hay = haystack.toLowerCase();
  return tokens.every((token) => hay.includes(token));
}