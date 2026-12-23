export function formatFinalOrderStatusLabel(status: string): string {
  const token = status.trim().toLowerCase();
  if (token === "draft") return "Billed";
  if (token === "submitted") return "Invoiced";
  return status.trim() || "—";
}

export function isFinalOrderBilledStatus(status: string): boolean {
  return status.trim().toLowerCase() === "draft";
}

export function finalOrderListActionLabel(status: string): "Tag" | "View" {
  return isFinalOrderBilledStatus(status) ? "Tag" : "View";
}
