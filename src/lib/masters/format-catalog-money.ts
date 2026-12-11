/**
 * API money fields (`gst_rate`, `dlp`, …) often arrive as `"18.00"` / `"1250.00"`.
 * UI and form state use plain numbers (`"18"`, `"1250"`).
 * Convert to wire shape only in request mappers (`catalogSkuFormToWire`).
 */

export function formatCatalogMoneyForDisplay(
  value: string | number | null | undefined
): string {
  if (value == null) return "";
  const text = typeof value === "number" ? String(value) : value.trim();
  if (text === "") return "";

  if (!/^-?\d+(\.\d+)?$/.test(text)) {
    return text;
  }

  const parsed = Number(text);
  if (!Number.isFinite(parsed)) {
    return text;
  }

  return String(parsed);
}

export function catalogMoneyToWire(
  value: string | undefined
): string | null {
  const trimmed = value?.trim() ?? "";
  if (trimmed === "") return null;

  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return trimmed;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return trimmed;
  }

  return parsed.toFixed(2);
}