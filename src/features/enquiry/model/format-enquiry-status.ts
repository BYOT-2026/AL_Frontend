import type { StatusTone } from "@/lib/status-styles";

export function formatEnquiryStatus(status: string | null | undefined): string {
  const raw = (status ?? "").trim();
  if (!raw) return "—";
  if (raw.toLowerCase() === "draft") return "Draft";
  if (raw.toLowerCase() === "converted") return "Submitted";
  if (raw.toLowerCase() === "cancelled") return "Cancelled";
  if (raw.toLowerCase() === "lost") return "Lost";
  return raw
    .split(/[\s_-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export function formatEnquiryNumberForDisplay(number: string | null | undefined): string {
  const trimmed = (number ?? "").trim();
  return trimmed === "" ? "—" : trimmed.toUpperCase();
}

export function formatEnquiryDate(value: string | null | undefined): string {
  if (!value) return "—";
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return value;
  return new Date(parsed).toLocaleDateString(undefined, { dateStyle: "medium" });
}

export function isEnquiryDraftStatus(status: string | null | undefined): boolean {
  return (status ?? "").trim().toLowerCase() === "draft";
}

export function isEnquirySubmittedStatus(status: string | null | undefined): boolean {
  return (status ?? "").trim().toLowerCase() === "converted";
}

export function isEnquiryCancelledStatus(
  status: string | null | undefined
): boolean {
  const key = (status ?? "").trim().toLowerCase();
  return key === "cancelled" || key === "canceled";
}

export function formatEnquiryMatchingStatus(
  status: string | null | undefined
): string {
  const raw = (status ?? "").trim();
  if (!raw) return "—";
  if (raw.toLowerCase() === "matched") return "Matched";
  if (raw.toLowerCase() === "unmatched") return "Unmatched";
  return raw
    .split(/[\s_-]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

export function enquiryMatchingStatusTone(
  status: string | null | undefined
): StatusTone {
  const key = (status ?? "").trim().toLowerCase();
  if (key === "matched") return "success";
  if (key === "unmatched") return "warning";
  return "muted";
}