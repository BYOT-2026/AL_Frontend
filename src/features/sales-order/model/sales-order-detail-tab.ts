export const SALES_ORDER_DETAIL_TABS = [
  "details",
  "sales-cart",
  "activity",
  "ledgers",
] as const;

export type SalesOrderDetailTab = (typeof SALES_ORDER_DETAIL_TABS)[number];

export const SALES_ORDER_DETAIL_ACTIVITY_ID_PARAM = "activityId";

export function parseSalesOrderDetailTab(
  value: string | null | undefined
): SalesOrderDetailTab {
  const tab = (value ?? "").trim();
  if (SALES_ORDER_DETAIL_TABS.includes(tab as SalesOrderDetailTab)) {
    return tab as SalesOrderDetailTab;
  }
  return "details";
}

export function salesOrderDetailTabQuery(
  tab: SalesOrderDetailTab,
  options?: { activityId?: string | null }
): string {
  const params = new URLSearchParams();
  if (tab !== "details") {
    params.set("tab", tab);
  }
  const activityId = options?.activityId?.trim();
  if (activityId) {
    params.set(SALES_ORDER_DETAIL_ACTIVITY_ID_PARAM, activityId);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function parseSalesOrderDetailActivityId(
  value: string | null | undefined
): string | null {
  const id = (value ?? "").trim();
  return id.length > 0 ? id : null;
}
