export type ActivityDocumentKind =
  "enquiry" | "quotation" | "sales-order" | "final-order";

export function activityTimelineUnsavedDescription(
  documentKind: ActivityDocumentKind
): string {
  switch (documentKind) {
    case "quotation":
      return "Save this quotation before logging an interaction or scheduling a follow-up.";
    case "enquiry":
      return "Save this enquiry before logging an interaction or scheduling a follow-up.";
    case "sales-order":
      return "Save this sales order before logging an interaction or scheduling a follow-up.";
    case "final-order":
      return "Save this final order before logging an interaction or scheduling a follow-up.";
  }
}
