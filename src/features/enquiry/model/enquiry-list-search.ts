import {
  enquiryBackupExecutivesDisplayName,
  enquiryPartyDisplayName,
  enquirySalesExecutiveDisplayName,
} from "@/features/enquiry/model/enquiry-display";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";
import {
  formatEnquiryDate,
  formatEnquiryNumberForDisplay,
  formatEnquiryStatus,
} from "@/features/enquiry/model/format-enquiry-status";
import { haystackMatchesListSearch } from "@/lib/search/list-haystack-search";

/** Visible enquiry list columns (ID, date, party, mobile, executives, status). */
export function enquiryListSearchHaystack(
  row: Enquiry,
  salesExecutiveNameById?: ReadonlyMap<string, string>
): string {
  const partyLabel = enquiryPartyDisplayName(row);
  const salesExecutiveLabel = enquirySalesExecutiveDisplayName(
    row,
    salesExecutiveNameById,
    row.salesExecutive
  );
  const backupLabel = enquiryBackupExecutivesDisplayName(row);
  const statusLabel = formatEnquiryStatus(row.status);
  const numberLabel = formatEnquiryNumberForDisplay(row.enquiryNumber);
  const dateLabel = formatEnquiryDate(row.enquiryDate);

  return [
    numberLabel,
    row.enquiryNumber,
    dateLabel,
    row.enquiryDate,
    partyLabel,
    row.leadName,
    row.customerName,
    row.refName,
    row.mobileNumber,
    salesExecutiveLabel,
    row.salesExecutiveName,
    row.salesExecutive,
    backupLabel,
    ...(row.backupExecutiveNames ?? []),
    statusLabel,
    row.status,
    row.reason,
  ]
    .filter((part) => {
      const text = (part ?? "").toString().trim();
      return text !== "" && text !== "—";
    })
    .join(" ");
}

export function enquiryMatchesListSearch(
  row: Enquiry,
  query: string,
  salesExecutiveNameById?: ReadonlyMap<string, string>
): boolean {
  return haystackMatchesListSearch(
    enquiryListSearchHaystack(row, salesExecutiveNameById),
    query
  );
}