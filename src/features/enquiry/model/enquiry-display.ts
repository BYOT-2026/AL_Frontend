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
  row: Pick<Enquiry, "salesExecutiveName">,
  salesExecutiveNameById?: ReadonlyMap<string, string>,
  salesExecutiveId?: string | null
): string {
  const fromApi = row.salesExecutiveName?.trim() ?? "";
  if (fromApi !== "") return fromApi;
  if (salesExecutiveId && salesExecutiveNameById) {
    return salesExecutiveNameById.get(salesExecutiveId) ?? "—";
  }
  return "—";
}

export function enquiryBackupExecutivesDisplayName(
  row: Pick<Enquiry, "backupExecutiveNames">
): string {
  const names = (row.backupExecutiveNames ?? [])
    .map((name) => name?.trim() ?? "")
    .filter((name) => name !== "");
  if (names.length === 0) return "—";
  return names.join(", ");
}