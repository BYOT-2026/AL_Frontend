export type PurchaseOrdersListTab = "queue" | "orders";

export type PurchaseOrdersListUrlState = {
  tab: PurchaseOrdersListTab;
  q: string;
};

export function parsePurchaseOrdersListUrl(
  searchParams: URLSearchParams
): PurchaseOrdersListUrlState {
  const rawTab = searchParams.get("tab");
  const tab: PurchaseOrdersListTab = rawTab === "orders" ? "orders" : "queue";
  return {
    tab,
    q: searchParams.get("q") ?? "",
  };
}

export function purchaseOrdersListUrlPatch(
  state: PurchaseOrdersListUrlState
): string {
  const params = new URLSearchParams();
  if (state.tab === "orders") params.set("tab", "orders");
  const q = state.q.trim();
  if (q) params.set("q", q);
  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}