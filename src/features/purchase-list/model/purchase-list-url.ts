export type PurchaseListTab = "editable" | "submitted";

export type PurchaseListUrlState = {
  tab: PurchaseListTab;
  q: string;
};

export function parsePurchaseListUrl(
  searchParams: URLSearchParams
): PurchaseListUrlState {
  const rawTab = searchParams.get("tab");
  const tab: PurchaseListTab =
    rawTab === "submitted" ? "submitted" : "editable";
  return {
    tab,
    q: searchParams.get("q") ?? "",
  };
}

export function purchaseListUrlPatch(state: PurchaseListUrlState): string {
  const params = new URLSearchParams();
  if (state.tab === "submitted") params.set("tab", "submitted");
  const q = state.q.trim();
  if (q) params.set("q", q);
  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}