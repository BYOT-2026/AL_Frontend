import type { EnquiryPartyOption } from "@/features/enquiry/components/enquiry-party-select";
import { parseEnquiryPartyValue } from "@/features/enquiry/model/enquiry-form.schema";
import type { Customer } from "@/features/customer/model/customer.types";
import type { Lead } from "@/features/lead/model/lead.types";
import type { QuotationHeaderFormValues } from "@/features/quotation/model/quotation-header.schema";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";

function appendPartyOptionIfMissing(
  options: readonly EnquiryPartyOption[],
  candidate: EnquiryPartyOption | null
): EnquiryPartyOption[] {
  if (!candidate) return [...options];
  if (options.some((row) => row.value === candidate.value)) return [...options];
  return [...options, candidate];
}

function partyOptionFromMaster(
  partyValue: string,
  customers: readonly Customer[],
  leads: readonly Lead[]
): EnquiryPartyOption | null {
  const parsed = parseEnquiryPartyValue(partyValue);
  if (!parsed) return null;
  if (parsed.kind === "customer") {
    const customer = customers.find((row) => row.id === parsed.id);
    if (!customer) return null;
    return {
      value: partyValue,
      label: customer.name,
      mobile: customer.phone,
      typeLabel: "Customer",
    };
  }
  const lead = leads.find((row) => row.id === parsed.id);
  if (!lead) return null;
  return {
    value: partyValue,
    label: lead.name,
    mobile: lead.phone,
    typeLabel: "Lead",
  };
}

/** Active customer/lead options plus the current quotation party (even if converted/inactive). */
export function quotationPartyOptionsWithSelectionContext(input: {
  activeOptions: readonly EnquiryPartyOption[];
  header: QuotationHeaderFormValues;
  detail?: QuotationDetailModel | null;
  customers: readonly Customer[];
  leads: readonly Lead[];
}): EnquiryPartyOption[] {
  let options = [...input.activeOptions];

  const headerParty = input.header.partyValue.trim();
  if (headerParty) {
    options = appendPartyOptionIfMissing(
      options,
      partyOptionFromMaster(headerParty, input.customers, input.leads)
    );
    if (!options.some((row) => row.value === headerParty)) {
      const parsed = parseEnquiryPartyValue(headerParty);
      if (parsed?.kind === "customer") {
        options = appendPartyOptionIfMissing(options, {
          value: headerParty,
          label: input.detail?.customerName?.trim() || "Customer",
          mobile: input.header.mobile.trim() || input.detail?.mobileNumber?.trim() || "",
          typeLabel: "Customer",
        });
      } else if (parsed?.kind === "lead") {
        options = appendPartyOptionIfMissing(options, {
          value: headerParty,
          label: input.detail?.leadName?.trim() || "Lead",
          mobile: input.header.mobile.trim() || input.detail?.mobileNumber?.trim() || "",
          typeLabel: "Lead",
        });
      }
    }
  }

  const detail = input.detail;
  if (detail?.customerId) {
    options = appendPartyOptionIfMissing(options, {
      value: `customer:${detail.customerId}`,
      label: detail.customerName?.trim() || "Customer",
      mobile: detail.mobileNumber?.trim() ?? "",
      typeLabel: "Customer",
    });
  }
  if (detail?.leadId) {
    options = appendPartyOptionIfMissing(options, {
      value: `lead:${detail.leadId}`,
      label: detail.leadName?.trim() || "Lead",
      mobile: detail.mobileNumber?.trim() ?? "",
      typeLabel: "Lead",
    });
  }

  return options;
}