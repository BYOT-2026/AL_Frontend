export function formatQuotationStatus(
  status: string | null | undefined
): string {
  const raw = (status ?? "").trim();
  if (!raw) return "—";
  const key = raw.toLowerCase();
  if (key === "draft") return "Draft";
  if (key === "submitted" || key === "converted") return "Submitted";
  if (key === "cancelled" || key === "canceled") return "Cancelled";
  return raw
    .split(/[\s_-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export function isQuotationDraftStatus(
  status: string | null | undefined
): boolean {
  return (status ?? "").trim().toLowerCase() === "draft";
}

export function isQuotationSubmittedStatus(
  status: string | null | undefined
): boolean {
  const key = (status ?? "").trim().toLowerCase();
  return key === "submitted" || key === "converted";
}

export function isQuotationCancelledStatus(
  status: string | null | undefined
): boolean {
  const key = (status ?? "").trim().toLowerCase();
  return key === "cancelled" || key === "canceled";
}

/** List and header display for `quotation_number` (e.g. `QTN-26-27-001`). */
export function formatQuotationNumberForDisplay(
  value: string | null | undefined
): string {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? "—" : trimmed.toUpperCase();
}