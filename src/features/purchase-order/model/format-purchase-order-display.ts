import { formatEnquiryDate } from "@/features/enquiry/model/format-enquiry-status";

export function formatPurchaseOrderIdForDisplay(
  poNo: string | null | undefined
): string {
  const trimmed = (poNo ?? "").trim();
  return trimmed === "" ? "—" : trimmed.toUpperCase();
}

export function formatPurchaseOrderListDate(
  value: string | null | undefined
): string {
  return formatEnquiryDate(value);
}