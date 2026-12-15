/** Item master status on transfer / adjustment list rows from the API wire. */
export function pickItemStatusFromStockOpsListWire(
  dto: Record<string, unknown>
): string | null {
  for (const key of ["item_status", "itemStatus"] as const) {
    const value = dto[key];
    if (typeof value === "string" && value.trim() !== "") {
      return value.trim();
    }
  }

  const status = dto.status;
  if (typeof status === "string" && status.trim() !== "") {
    const lower = status.trim().toLowerCase();
    if (lower === "active" || lower === "disabled" || lower === "inactive") {
      return lower === "inactive" ? "disabled" : lower;
    }
  }

  return null;
}