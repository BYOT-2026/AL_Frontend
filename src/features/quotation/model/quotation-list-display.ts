import { enquiryBackupExecutivesDisplayName } from "@/features/enquiry/model/enquiry-display";
import type { QuotationListItemModel } from "@/features/quotation/model/quotation.types";

export function quotationListBackupExecutivesLabel(
  row: Pick<
    QuotationListItemModel,
    "backupExecutiveIds" | "backupExecutiveNames"
  >
): string {
  return enquiryBackupExecutivesDisplayName({
    backupExecutive: row.backupExecutiveIds,
    backupExecutiveNames: row.backupExecutiveNames,
  });
}

export function quotationListBackupExecutiveNames(
  row: Pick<QuotationListItemModel, "backupExecutiveNames">
): string[] {
  return (row.backupExecutiveNames ?? [])
    .map((name) => name?.trim() ?? "")
    .filter((name) => name !== "");
}