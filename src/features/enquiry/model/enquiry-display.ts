import type { Enquiry } from "@/features/enquiry/model/enquiry.types";

export function enquiryPartyDisplayName(
  row: Pick<Enquiry, "refName" | "leadName" | "customerName">
): string {
  const lead = row.leadName?.trim() ?? "";
  if (lead !== "") return lead;
  const customer = row.customerName?.trim() ?? "";
  if (customer !== "") return customer;
  const ref = row.refName?.trim() ?? "";
  return ref === "" ? "—" : ref;
}

export function enquirySalesExecutiveDisplayName(
  row: Pick<Enquiry, "salesExecutiveName" | "salesExecutive">,
  salesExecutiveNameById?: ReadonlyMap<string, string>,
  salesExecutiveId?: string | null
): string {
  const fromApi = row.salesExecutiveName?.trim() ?? "";
  if (fromApi !== "") return fromApi;
  const id = (salesExecutiveId ?? row.salesExecutive ?? "").trim();
  if (id && salesExecutiveNameById) {
    const fromCatalog = salesExecutiveNameById.get(id)?.trim() ?? "";
    if (fromCatalog !== "") return fromCatalog;
  }
  return "—";
}

export function enquiryBackupExecutivesDisplayName(
  row: Pick<Enquiry, "backupExecutiveNames" | "backupExecutive">,
  executiveNameById?: ReadonlyMap<string, string>,
  backupExecutiveIds?: readonly string[]
): string {
  const names = (row.backupExecutiveNames ?? [])
    .map((name) => name?.trim() ?? "")
    .filter((name) => name !== "");
  if (names.length > 0) return names.join(", ");

  const ids =
    backupExecutiveIds && backupExecutiveIds.length > 0
      ? backupExecutiveIds
      : (row.backupExecutive ?? []);
  if (executiveNameById && ids.length > 0) {
    const fromCatalog = ids
      .map((id) => executiveNameById.get(id)?.trim() ?? "")
      .filter((label) => label !== "");
    if (fromCatalog.length > 0) return fromCatalog.join(", ");
  }

  return "—";
}