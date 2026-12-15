/** `ch`-based width from the longest label in one column (all rows share that column width). */
export function grnFieldWidthCh(
  labels: string[],
  options?: { floor?: number; cap?: number; paddingCh?: number }
): string {
  const floor = options?.floor ?? 10;
  const cap = options?.cap ?? 44;
  const paddingCh = options?.paddingCh ?? 2;
  let maxLen = floor;
  for (const raw of labels) {
    const len = raw.trim().length;
    if (len > maxLen) maxLen = len;
  }
  return `${Math.min(maxLen + paddingCh, cap)}ch`;
}