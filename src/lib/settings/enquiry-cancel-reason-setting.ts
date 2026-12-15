/** `GET /api/v1/settings?type=reason_code` — enquiry cancel reasons. */
export const ENQUIRY_CANCEL_REASON_SETTING_TYPE = "reason_code" as const;

export const DEFAULT_ENQUIRY_CANCEL_REASON_VALUES = [
  "Price",
  "Delivery Time",
  "Product Unavailability",
  "Other",
] as const;

export function formatEnquiryCancelReasonForDisplay(value: string): string {
  return value.trim();
}