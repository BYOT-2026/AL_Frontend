import type { Customer } from "@/features/customer/model/customer.types";
import { parseEnquiryPartyValue } from "@/features/enquiry/model/enquiry-form.schema";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";
import type { Lead } from "@/features/lead/model/lead.types";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";
import type { QuotationHeaderFormValues } from "@/features/quotation/model/quotation-header.schema";
import { isRegisteredGstType } from "@/lib/forms/gst-party-form-validation";

export type QuotationExportPartyBlock = {
  name: string;
  mobile: string;
  address: string;
  gstin: string | null;
};

function gstinForParty(
  gstType: string | null | undefined,
  gstin: string | null | undefined
): string | null {
  if (!isRegisteredGstType(gstType ?? undefined)) return null;
  const trimmed = gstin?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

function partyBlockFromCustomer(customer: Customer): Omit<QuotationExportPartyBlock, "name" | "mobile"> {
  return {
    address: customer.address?.trim() ?? "",
    gstin: gstinForParty(customer.gstType, customer.gstin),
  };
}

function partyBlockFromLead(lead: Lead): Omit<QuotationExportPartyBlock, "name" | "mobile"> {
  return {
    address: lead.address?.trim() ?? "",
    gstin: gstinForParty(lead.gstType, lead.gstin),
  };
}

/** Same sources as Details → Mobile Number (not customer/lead master phone). */
export function quotationExportPartyMobileFromDetails(input: {
  header: QuotationHeaderFormValues;
  detail?: QuotationDetailModel | null;
  enquiry?: Enquiry | null;
}): string {
  const fromHeader = input.header.mobile.trim();
  if (fromHeader) return fromHeader;
  const fromDetail = input.detail?.mobileNumber?.trim() ?? "";
  if (fromDetail) return fromDetail;
  return input.enquiry?.mobileNumber?.trim() ?? "";
}

export function resolveQuotationExportParty(input: {
  header: QuotationHeaderFormValues;
  partyDisplayName: string;
  detail?: QuotationDetailModel | null;
  enquiry?: Enquiry | null;
  customers: readonly Customer[];
  leads: readonly Lead[];
}): QuotationExportPartyBlock {
  const mobile = quotationExportPartyMobileFromDetails({
    header: input.header,
    detail: input.detail,
    enquiry: input.enquiry,
  });

  const parsed = parseEnquiryPartyValue(input.header.partyValue);
  if (parsed?.kind === "customer") {
    const customer = input.customers.find((row) => row.id === parsed.id);
    if (customer) {
      return {
        name: customer.name,
        mobile,
        ...partyBlockFromCustomer(customer),
      };
    }
  }
  if (parsed?.kind === "lead") {
    const lead = input.leads.find((row) => row.id === parsed.id);
    if (lead) {
      return {
        name: lead.name,
        mobile,
        ...partyBlockFromLead(lead),
      };
    }
  }

  if (input.detail?.customerId) {
    const customer = input.customers.find(
      (row) => row.id === input.detail?.customerId
    );
    if (customer) {
      return {
        name: customer.name,
        mobile,
        ...partyBlockFromCustomer(customer),
      };
    }
  }
  if (input.detail?.leadId) {
    const lead = input.leads.find((row) => row.id === input.detail?.leadId);
    if (lead) {
      return {
        name: lead.name,
        mobile,
        ...partyBlockFromLead(lead),
      };
    }
  }

  return {
    name: input.partyDisplayName,
    mobile,
    address: "",
    gstin: null,
  };
}