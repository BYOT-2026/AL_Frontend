export const QUOTATION_DETAIL_TABS = [
  "details",
  "quotation",
  "activity",
  "ledgers",
] as const;

export type QuotationDetailTab = (typeof QUOTATION_DETAIL_TABS)[number];

export const QUOTATION_DETAIL_ACTIVITY_ID_PARAM = "activityId";

export function parseQuotationDetailTab(
  value: string | null | undefined
): QuotationDetailTab {
  const tab = (value ?? "").trim();
  if (QUOTATION_DETAIL_TABS.includes(tab as QuotationDetailTab)) {
    return tab as QuotationDetailTab;
  }
  return "details";
}

export function quotationDetailTabQuery(
  tab: QuotationDetailTab,
  options?: { activityId?: string | null }
): string {
  const params = new URLSearchParams();
  if (tab !== "details") {
    params.set("tab", tab);
  }
  const activityId = options?.activityId?.trim();
  if (activityId) {
    params.set(QUOTATION_DETAIL_ACTIVITY_ID_PARAM, activityId);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function parseQuotationDetailActivityId(
  value: string | null | undefined
): string | null {
  const id = (value ?? "").trim();
  return id.length > 0 ? id : null;
}