import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";
import type { QuotationHeaderFormValues } from "@/features/quotation/model/quotation-header.schema";
import { parseEnquiryPartyValue } from "@/features/quotation/model/quotation-header.schema";
import type { components } from "@/lib/api-types";
import {
  OPENAPI_REFERENCE_POS_SALE_ENABLED,
  referenceInputWithPosSale,
  type ReferenceInputWire,
} from "@/lib/reference/reference-input-wire";

export type QuotationReferenceWire = ReferenceInputWire;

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
    isPosSale: OPENAPI_REFERENCE_POS_SALE_ENABLED
      ? Boolean(detail.isPosSale)
      : false,
  };
}

export function quotationHeaderToPartyPatchWire(
  header: QuotationHeaderFormValues
): Pick<
  components["schemas"]["QuotationPatchRequest"],
  "lead_id" | "customer_id" | "mobile_number" | "referred_by" | "is_pos_sale"
> {
  const party = parseEnquiryPartyValue(header.partyValue);
  return {
    lead_id: party?.kind === "lead" ? party.id : null,
    customer_id: party?.kind === "customer" ? party.id : null,
    mobile_number: header.mobile.trim() || null,
    referred_by: header.referredBy?.trim() || null,
    is_pos_sale: header.isPosSale ?? false,
  };
}

export function quotationHeaderToReferenceWire(
  header: QuotationHeaderFormValues
): QuotationReferenceWire {
  const party = parseEnquiryPartyValue(header.partyValue);
  const base: components["schemas"]["ReferenceInput"] = {
    sales_executive: header.salesExecutiveId.trim() || null,
    backup_executive:
      header.backupExecutiveIds.length > 0 ? header.backupExecutiveIds : null,
    lead_id: party?.kind === "lead" ? party.id : null,
    customer_id: party?.kind === "customer" ? party.id : null,
    mobile_number: header.mobile.trim() || null,
    referred_by: header.referredBy?.trim() || null,
    is_pos_sale: header.isPosSale ?? false,
  };
  return referenceInputWithPosSale(base, header.isPosSale ?? false);
}

/** Quotation was created from enquiry submit (`enquiry_id` set). */
export function isQuotationLinkedToEnquiry(
  detail: QuotationDetailModel | null | undefined
): boolean {
  return Boolean(detail?.enquiryId?.trim());
}

/** After PATCH, party, mobile, and referred by come from the saved quotation. */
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
    partyTypeLabel:
      fromServer.partyTypeLabel || input.headerSaved.partyTypeLabel,
    mobile: fromServer.mobile,
    referredBy: fromServer.referredBy,
  };
}
