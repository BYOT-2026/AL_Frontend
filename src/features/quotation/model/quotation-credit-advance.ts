export const QUOTATION_PAYMENT_KINDS = ["credit", "advance"] as const;

export type QuotationPaymentKind = (typeof QUOTATION_PAYMENT_KINDS)[number];

export function isQuotationPaymentKind(
  value: unknown
): value is QuotationPaymentKind {
  return value === "credit" || value === "advance";
}

/** Credit is `is_credited: true`. Advance is `is_credited: false`. */
export function quotationIsCreditedFromPaymentKind(
  kind: QuotationPaymentKind
): boolean {
  return kind === "credit";
}
