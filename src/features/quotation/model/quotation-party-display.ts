import type { EnquiryPartyOption } from "@/features/enquiry/components/enquiry-party-select";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";
import type { QuotationHeaderFormValues } from "@/features/quotation/model/quotation-header.schema";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";

function partyValueFromContext(input: {
  header: QuotationHeaderFormValues;
  detail?: QuotationDetailModel | null;
  enquiry?: Enquiry | null;
}): string {
  const fromHeader = input.header.partyValue.trim();
  if (fromHeader) return fromHeader;
  const detail = input.detail;
  if (detail?.customerId) return `customer:${detail.customerId}`;
  if (detail?.leadId) return `lead:${detail.leadId}`;
  const enquiry = input.enquiry;
  if (enquiry?.customerId) return `customer:${enquiry.customerId}`;
  if (enquiry?.leadId) return `lead:${enquiry.leadId}`;
  return "";
}

/**
 * Party display for quotation Details and exports.
 * Never uses `ref_name` — that is the sales-cycle reference code, not the party name.
 */
export function resolveQuotationPartyDisplayName(input: {
  header: QuotationHeaderFormValues;
  detail?: QuotationDetailModel | null;
  enquiry?: Enquiry | null;
  partyOptions: readonly EnquiryPartyOption[];
}): string {
  const enquiry = input.enquiry;
  const detail = input.detail;

  const leadName = enquiry?.leadName?.trim() ?? "";
  if (leadName) return leadName;

  const customerName = enquiry?.customerName?.trim() ?? "";
  if (customerName) return customerName;

  const partyValue = partyValueFromContext(input);
  if (partyValue) {
    const match = input.partyOptions.find((row) => row.value === partyValue);
    if (match) return match.label;
  }

  const detailLead = detail?.leadName?.trim() ?? "";
  if (detailLead) return detailLead;

  const detailCustomer = detail?.customerName?.trim() ?? "";
  if (detailCustomer) return detailCustomer;

  return "—";
}