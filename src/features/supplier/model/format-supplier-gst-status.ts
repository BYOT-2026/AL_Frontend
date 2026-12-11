/** GST registration status for supplier list display (from `gst_type`). */
export function formatSupplierGstStatus(gstType: string | null): string {
  if (gstType === "regular") return "Regular";
  if (gstType === "unregistered") return "Unregistered";
  return "—";
}