import type { Activity } from "@/features/activity/model/activity.types";

function normalizeToken(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

/** `reason` values that name a document stage, not follow-up outcome or system narrative. */
export function isActivityDocumentStageReason(text: string): boolean {
  const token = normalizeToken(text);
  return (
    token === "enquiry" ||
    token === "quotation" ||
    token === "salesquotation" ||
    token === "salesorder" ||
    token === "finalorder" ||
    token === "grn"
  );
}

export function inferActivityStageFromDocumentNumber(
  documentNumber: string | null | undefined
): string | null {
  const token = (documentNumber ?? "").trim().toUpperCase();
  if (token.startsWith("ENQ")) return "Enquiry";
  if (token.startsWith("QTN")) return "Sales Quotation";
  if (token.startsWith("SO")) return "Sales Order";
  if (token.startsWith("FO")) return "Final Order";
  return null;
}

export function formatActivityStageReasonLabel(
  reason: string | null | undefined
): string | null {
  const trimmed = reason?.trim() ?? "";
  if (!trimmed || !isActivityDocumentStageReason(trimmed)) return null;
  const token = normalizeToken(trimmed);
  if (token === "enquiry") return "Enquiry";
  if (token === "quotation" || token === "salesquotation") {
    return "Sales Quotation";
  }
  if (token === "salesorder") return "Sales Order";
  if (token === "finalorder") return "Final Order";
  if (token === "grn") return "GRN";
  return trimmed;
}

type ActivityStageSource = Pick<
  Activity,
  "type" | "status" | "reason" | "documentNumber"
>;

function stageFromActivityRecord(activity: ActivityStageSource): string | null {
  const fromReason = formatActivityStageReasonLabel(activity.reason);
  if (fromReason) return fromReason;
  return inferActivityStageFromDocumentNumber(activity.documentNumber);
}

/**
 * Stage badge for a timeline row — from what was stored at capture, not the
 * screen the user is viewing now.
 */
export function activityCapturedStageLabel(
  activity: ActivityStageSource,
  options?: {
    /** Only for rows with no stage metadata (e.g. legacy); not for shared-reference history. */
    currentDocumentStageLabel?: string | null;
  }
): string | null {
  const fromRecord = stageFromActivityRecord(activity);
  if (fromRecord) return fromRecord;

  const fallback = options?.currentDocumentStageLabel?.trim() || null;
  return fallback;
}
