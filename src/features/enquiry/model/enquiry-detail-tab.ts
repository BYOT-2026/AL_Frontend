export const ENQUIRY_DETAIL_TABS = [
  "details",
  "requirements",
  "activity",
  "ledgers",
] as const;

export type EnquiryDetailTab = (typeof ENQUIRY_DETAIL_TABS)[number];

export function parseEnquiryDetailTab(
  value: string | null | undefined
): EnquiryDetailTab {
  const tab = (value ?? "").trim();
  if (ENQUIRY_DETAIL_TABS.includes(tab as EnquiryDetailTab)) {
    return tab as EnquiryDetailTab;
  }
  return "details";
}

export function enquiryDetailTabQuery(tab: EnquiryDetailTab): string {
  return tab === "details" ? "" : `?tab=${encodeURIComponent(tab)}`;
}