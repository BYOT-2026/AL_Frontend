import { parseEnquiryPartyValue } from "@/features/enquiry/model/enquiry-form.schema";

export type SalesOrderHeaderValues = {
  partyValue: string;
  partyTypeLabel: string;
  mobile: string;
  referredBy: string;
  salesExecutiveId: string;
  backupExecutiveIds: string[];
  isPosSale: boolean;
};

export const SALES_ORDER_HEADER_DEFAULTS: SalesOrderHeaderValues = {
  partyValue: "",
  partyTypeLabel: "",
  mobile: "",
  referredBy: "",
  salesExecutiveId: "",
  backupExecutiveIds: [],
  isPosSale: false,
};

export function salesOrderCreateHeaderError(
  header: SalesOrderHeaderValues
): string | null {
  const party = parseEnquiryPartyValue(header.partyValue);
  if (!party) return "Select customer only.";
  if (party.kind === "lead") {
    return "Assign a customer before creating a sales order.";
  }
  if (header.mobile.trim().length !== 10) {
    return "Enter a 10-digit mobile number.";
  }
  if (header.salesExecutiveId.trim() === "") {
    return "Sales executive is required.";
  }
  if (header.backupExecutiveIds.includes(header.salesExecutiveId)) {
    return "Backup executives cannot include the sales executive.";
  }
  return null;
}

export function salesOrderPartyIds(partyValue: string): {
  customerId: string | null;
  leadId: string | null;
} {
  const party = parseEnquiryPartyValue(partyValue);
  if (!party) return { customerId: null, leadId: null };
  if (party.kind === "customer") {
    return { customerId: party.id, leadId: null };
  }
  return { customerId: null, leadId: party.id };
}
