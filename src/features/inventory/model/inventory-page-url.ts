import {
  applyMasterActiveDisabledStatusViewToParams,
  masterActiveDisabledApiStatus,
  parseMasterActiveDisabledStatusView,
  type MasterActiveDisabledListViewFilter,
} from "@/lib/masters/master-active-disabled-list-url";
export type InventoryPageTab = "list" | "adjustments" | "transfers";

export type InventoryListStatusView = MasterActiveDisabledListViewFilter;

export type InventoryPageUrlState = {
  tab: InventoryPageTab;
  page: number;
  /** List tab inventory search */
  q: string;
  /** Adjustments tab search (separate from list `q`) */
  adjustmentsQ: string;
  /** Transfers tab search */
  transfersQ: string;
  statusView: InventoryListStatusView;
};

export function parseInventoryPageUrl(
  searchParams: URLSearchParams
): InventoryPageUrlState {
  const rawPage = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.floor(rawPage) : 1;
  const rawTab = searchParams.get("tab");
  const tab: InventoryPageTab =
    rawTab === "adjustments"
      ? "adjustments"
      : rawTab === "transfers"
        ? "transfers"
        : "list";
  return {
    tab,
    page,
    q: searchParams.get("q")?.trim() ?? "",
    adjustmentsQ: searchParams.get("adj_q")?.trim() ?? "",
    transfersQ: searchParams.get("xfer_q")?.trim() ?? "",
    statusView: parseMasterActiveDisabledStatusView(searchParams),
  };
}

export function inventoryListApiStatus(
  view: InventoryListStatusView
): "active" | "disabled" | undefined {
  return masterActiveDisabledApiStatus(view);
}

export function inventoryListOffset(page: number, pageSize: number): number {
  return Math.max(0, (page - 1) * pageSize);
}

export type ResolveInventoryPageTabAccess = {
  canViewAdjustmentsTab: boolean;
  canViewTransfersTab: boolean;
};

/** Picks a tab the user may open. List is always allowed; other tabs need their access flag. */
export function resolveInventoryPageTab(
  urlState: InventoryPageUrlState,
  access: ResolveInventoryPageTabAccess
): InventoryPageTab {
  if (urlState.tab === "adjustments" && access.canViewAdjustmentsTab) {
    return "adjustments";
  }
  if (urlState.tab === "transfers" && access.canViewTransfersTab) {
    return "transfers";
  }
  return "list";
}

export function inventoryPageUrlPatch(
  patch: Partial<InventoryPageUrlState>
): string {
  const params = new URLSearchParams();
  const tab = patch.tab ?? "list";
  const page = patch.page ?? 1;
  const q = patch.q?.trim() ?? "";
  const adjustmentsQ = patch.adjustmentsQ?.trim() ?? "";
  const transfersQ = patch.transfersQ?.trim() ?? "";
  const statusView = patch.statusView ?? "active";

  if (tab === "adjustments") params.set("tab", "adjustments");
  if (tab === "transfers") params.set("tab", "transfers");
  if (page > 1) params.set("page", String(page));
  if (q) params.set("q", q);
  if (adjustmentsQ) params.set("adj_q", adjustmentsQ);
  if (transfersQ) params.set("xfer_q", transfersQ);
  applyMasterActiveDisabledStatusViewToParams(params, statusView);

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}