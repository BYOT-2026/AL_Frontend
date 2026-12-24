export function formatApprovalOrderNumber(
  value: string | null | undefined
): string {
  const trimmed = value?.trim() ?? "";
  return trimmed.toUpperCase() || "—";
}

export function formatApprovalDate(value: string | null | undefined): string {
  if (!value) return "—";
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) return value;
  return new Date(parsed).toLocaleDateString(undefined, {
    dateStyle: "medium",
  });
}

export function formatApprovalType(kind: string): string {
  switch (kind) {
    case "sales_return":
      return "Sales Return";
    case "material_return":
      return "Material Return";
    case "refund":
      return "Refund";
    case "edit_access":
      return "Edit Access";
    default:
      return kind.trim().replaceAll("_", " ") || "—";
  }
}
