export function isPurchaseOrderDraftStatus(
  status: string | null | undefined
): boolean {
  return (status ?? "").trim().toLowerCase() === "draft";
}