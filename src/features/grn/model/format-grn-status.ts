const GRN_STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  submitted: "Submitted",
  amended: "Amended",
  cancelled: "Cancelled",
};

/** Display label only — backend owns status values and transitions. */
export function formatGrnStatus(status: string): string {
  const key = status.trim().toLowerCase();
  return GRN_STATUS_LABELS[key] ?? status;
}

export function formatGrnDate(value: string | null | undefined): string {
  if (!value) return "—";
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return value;
  return new Date(parsed).toLocaleDateString(undefined, { dateStyle: "medium" });
}

/** List and header display for `grn_number` (e.g. `GRN-001`). */
export function formatGrnNumberForDisplay(
  grnNumber: string | null | undefined
): string {
  const trimmed = grnNumber?.trim() ?? "";
  return trimmed === "" ? "—" : trimmed.toUpperCase();
}