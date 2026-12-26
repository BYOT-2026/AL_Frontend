import { ENQUIRY_NEW_DRAFT_SESSION_QUERY } from "@/lib/routes/master-routes";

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

export const ENQUIRY_DETAIL_ACTIVITY_ID_PARAM = "activityId";

export function enquiryDetailTabQuery(
  tab: EnquiryDetailTab,
  options?: { activityId?: string | null; draft?: string | null }
): string {
  const params = new URLSearchParams();
  if (tab !== "details") {
    params.set("tab", tab);
  }
  const draft = options?.draft?.trim();
  if (draft) {
    params.set(ENQUIRY_NEW_DRAFT_SESSION_QUERY, draft);
  }
  const activityId = options?.activityId?.trim();
  if (activityId) {
    params.set(ENQUIRY_DETAIL_ACTIVITY_ID_PARAM, activityId);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function parseEnquiryDetailActivityId(
  value: string | null | undefined
): string | null {
  const id = (value ?? "").trim();
  return id.length > 0 ? id : null;
}