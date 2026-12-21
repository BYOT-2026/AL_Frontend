import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";
import type { QuotationHeaderFormValues } from "@/features/quotation/model/quotation-header.schema";
import { parseEnquiryPartyValue } from "@/features/quotation/model/quotation-header.schema";
import type { components } from "@/lib/api-types";

export type QuotationReferenceWire = components["schemas"]["ReferenceInput"];

export function quotationDetailToHeaderValues(
  detail: QuotationDetailModel
): QuotationHeaderFormValues {
  const partyValue = detail.customerId
    ? `customer:${detail.customerId}`
    : detail.leadId
      ? `lead:${detail.leadId}`
      : "";

  return {
    partyValue,
    mobile: detail.mobileNumber?.trim() ?? "",
    partyTypeLabel: detail.customerId
      ? "Customer"
      : detail.leadId
        ? "Lead"
        : "",
    salesExecutiveId: detail.salesExecutiveId?.trim() ?? "",
    backupExecutiveIds: detail.backupExecutiveIds ?? [],
    referredBy: detail.referredBy?.trim() ?? "",
  };
}

export function quotationHeaderToPartyPatchWire(
  header: QuotationHeaderFormValues
): Pick<
  components["schemas"]["QuotationPatchRequest"],
  "lead_id" | "customer_id"
> {
  const party = parseEnquiryPartyValue(header.partyValue);
  return {
    lead_id: party?.kind === "lead" ? party.id : null,
    customer_id: party?.kind === "customer" ? party.id : null,
  };
}

export function quotationHeaderToReferenceWire(
  header: QuotationHeaderFormValues
): QuotationReferenceWire {
  const party = parseEnquiryPartyValue(header.partyValue);
  return {
    sales_executive: header.salesExecutiveId.trim() || null,
    backup_executive:
      header.backupExecutiveIds.length > 0
        ? header.backupExecutiveIds
        : null,
    lead_id: party?.kind === "lead" ? party.id : null,
    customer_id: party?.kind === "customer" ? party.id : null,
    mobile_number: header.mobile.trim() || null,
    referred_by: header.referredBy?.trim() || null,
  };
}

/** Quotation was created from enquiry submit (`enquiry_id` set). */
export function isQuotationLinkedToEnquiry(
  detail: QuotationDetailModel | null | undefined
): boolean {
  return Boolean(detail?.enquiryId?.trim());
}

/** After PATCH, keep executives/mobile the user edited; party ids come from the server. */
export function quotationHeaderAfterDraftPatchSave(input: {
  savedDetail: QuotationDetailModel;
  headerSaved: QuotationHeaderFormValues;
  detailsEditable: boolean;
}): QuotationHeaderFormValues {
  if (!input.detailsEditable) {
    return quotationDetailToHeaderValues(input.savedDetail);
  }
  const fromServer = quotationDetailToHeaderValues(input.savedDetail);
  return {
    ...input.headerSaved,
    partyValue: fromServer.partyValue || input.headerSaved.partyValue,
    partyTypeLabel: fromServer.partyTypeLabel || input.headerSaved.partyTypeLabel,
  };
}