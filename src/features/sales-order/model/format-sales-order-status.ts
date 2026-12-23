import { formatEnquiryDate } from "@/features/enquiry/model/format-enquiry-status";

export function formatSalesOrderNumberForDisplay(
  value: string | null | undefined
): string {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? "—" : trimmed.toUpperCase();
}

export function formatSalesOrderDate(value: string | null | undefined): string {
  return formatEnquiryDate(value);
}

export function formatSalesOrderStatusLabel(status: string): string {
  const token = status.trim().toLowerCase();
  if (token === "draft") return "Draft";
  if (token === "confirmed") return "Confirmed";
  if (token === "submitted") return "Submitted";
  if (token === "canceled" || token === "cancelled") return "Canceled";
  return status.trim() || "—";
}

export function isSalesOrderDraftStatus(status: string): boolean {
  return status.trim().toLowerCase() === "draft";
}

export function salesOrderListActionLabel(
  status: string
): "Edit" | "Open" | "View" {
  const token = status.trim().toLowerCase();
  if (token === "draft") return "Edit";
  if (token === "confirmed") return "Open";
  return "View";
}
