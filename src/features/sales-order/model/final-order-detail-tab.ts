export const FINAL_ORDER_DETAIL_TABS = [
  "details",
  "billing",
  "activity",
  "ledgers",
] as const;

export type FinalOrderDetailTab = (typeof FINAL_ORDER_DETAIL_TABS)[number];

export function parseFinalOrderDetailTab(
  value: string | null | undefined
): FinalOrderDetailTab {
  const tab = (value ?? "").trim();
  if (tab === "timeline") return "activity";
  if (FINAL_ORDER_DETAIL_TABS.includes(tab as FinalOrderDetailTab)) {
    return tab as FinalOrderDetailTab;
  }
  return "details";
}

export function finalOrderDetailTabQuery(tab: FinalOrderDetailTab): string {
  if (tab === "details") return "";
  return `?tab=${tab}`;
}
