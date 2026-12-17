export type ActivityDocumentKind = "enquiry" | "quotation";

export function activityTimelineUnsavedDescription(
  documentKind: ActivityDocumentKind
): string {
  switch (documentKind) {
    case "quotation":
      return "Save this quotation before logging an interaction or scheduling a follow-up.";
    case "enquiry":
      return "Save this enquiry before logging an interaction or scheduling a follow-up.";
  }
}