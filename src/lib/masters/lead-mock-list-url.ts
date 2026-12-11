/** Leads and mocks: active | converted | all (maps to API `converted`). */
export type LeadMockListViewFilter = "active" | "converted" | "all";

export function parseLeadMockListView(
  params: URLSearchParams
): LeadMockListViewFilter {
  const raw = params.get("status");
  if (raw === "converted" || raw === "all") return raw;
  return "active";
}

export function leadMockListApiConverted(
  view: LeadMockListViewFilter
): boolean | undefined {
  if (view === "converted") return true;
  if (view === "active") return false;
  return undefined;
}

export function applyLeadMockListViewToParams(
  params: URLSearchParams,
  view: LeadMockListViewFilter
): void {
  if (view === "converted" || view === "all") {
    params.set("status", view);
  }
}