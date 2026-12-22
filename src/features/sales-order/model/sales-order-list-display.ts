import {
  enquiryBackupExecutivesDisplayName,
  enquirySalesExecutiveDisplayName,
} from "@/features/enquiry/model/enquiry-display";
import type { SalesOrderListItem } from "@/features/sales-order/model/sales-order.types";

export function salesOrderListPartyName(row: SalesOrderListItem): string {
  const customer = row.customerName?.trim() ?? "";
  if (customer !== "") return customer;
  const lead = row.leadName?.trim() ?? "";
  if (lead !== "") return lead;
  return "—";
}

export function salesOrderListSalesExecutiveName(
  row: Pick<SalesOrderListItem, "salesExecutiveId" | "salesExecutiveName">
): string {
  return enquirySalesExecutiveDisplayName({
    salesExecutiveName: row.salesExecutiveName,
    salesExecutive: row.salesExecutiveId,
  });
}

export function salesOrderListBackupExecutivesLabel(
  row: Pick<SalesOrderListItem, "backupExecutiveIds" | "backupExecutiveNames">
): string {
  return enquiryBackupExecutivesDisplayName({
    backupExecutive: row.backupExecutiveIds ?? [],
    backupExecutiveNames: row.backupExecutiveNames ?? [],
  });
}

export function salesOrderListBackupExecutiveNames(
  row: Pick<SalesOrderListItem, "backupExecutiveNames">
): string[] {
  return row.backupExecutiveNames ?? [];
}

export function salesOrderListQuotationNumberLabel(
  row: Pick<SalesOrderListItem, "quotationNumber">
): string {
  const number = row.quotationNumber?.trim() ?? "";
  return number !== "" ? number : "—";
}