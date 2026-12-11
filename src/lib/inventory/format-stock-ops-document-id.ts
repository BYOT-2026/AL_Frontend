/** Stock adjustment / transfer naming-series ids (e.g. adj-001 → ADJ-001). */
export function formatStockOpsDocumentId(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed === "") return trimmed;
  return trimmed.toUpperCase();
}