/** Remark / audit timestamps on purchase orders (API ISO strings). */
export function formatPurchaseOrderRemarkDateTime(
  value: string | null | undefined
): string {
  const raw = value?.trim() ?? "";
  if (raw === "") return "—";
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return raw;
  return new Date(parsed).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}