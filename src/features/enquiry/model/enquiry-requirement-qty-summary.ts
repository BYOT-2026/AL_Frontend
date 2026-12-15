import type { EnquiryLineFormValues } from "@/features/enquiry/model/enquiry-form.schema";

export function enquiryLineHasRequirementCapture(
  line: EnquiryLineFormValues | undefined
): boolean {
  if (!line) return false;
  return Boolean(
    line.extractedItemName?.trim() ||
      line.extractedQty?.trim() ||
      line.extractedSkuCode?.trim() ||
      line.matchingStatus?.trim()
  );
}

export function isEnquiryRequirementLineUnmatched(
  line: EnquiryLineFormValues
): boolean {
  return (
    enquiryLineHasRequirementCapture(line) &&
    !(line.catalogItemKey?.trim() ?? "")
  );
}

export function isEnquiryRequirementLineMatched(
  line: EnquiryLineFormValues
): boolean {
  return (
    enquiryLineHasRequirementCapture(line) &&
    Boolean(line.catalogItemKey?.trim())
  );
}

export type EnquiryRequirementQtySummary = {
  totalItemCount: number;
  matchedItemCount: number;
  unmatchedItemCount: number;
  extractedQty: number;
  requirementQty: number;
  excludedQty: number;
};

export function summarizeEnquiryRequirementQty(
  lines: EnquiryLineFormValues[]
): EnquiryRequirementQtySummary {
  let totalItemCount = 0;
  let matchedItemCount = 0;
  let unmatchedItemCount = 0;
  let extractedQty = 0;
  let requirementQty = 0;
  let excludedQty = 0;

  for (const line of lines) {
    if ((line.catalogItemKey?.trim() ?? "") !== "") {
      totalItemCount += 1;
    }

    const extractLineQty = parseDisplayQty(
      line.extractedQty?.trim() || undefined
    );
    const requirementLineQty = parseDisplayQty(line.qty);

    if (isEnquiryRequirementLineUnmatched(line)) {
      unmatchedItemCount += 1;
      const excludedLineQty = extractLineQty ?? requirementLineQty;
      if (excludedLineQty != null) {
        extractedQty += excludedLineQty;
        excludedQty += excludedLineQty;
      }
      continue;
    }

    if (isEnquiryRequirementLineMatched(line)) {
      matchedItemCount += 1;
    }

    if (extractLineQty != null) {
      extractedQty += extractLineQty;
    } else if (requirementLineQty != null) {
      extractedQty += requirementLineQty;
    }

    if ((line.catalogItemKey?.trim() ?? "") && requirementLineQty != null) {
      requirementQty += requirementLineQty;
    }
  }

  return {
    totalItemCount,
    matchedItemCount,
    unmatchedItemCount,
    extractedQty,
    requirementQty,
    excludedQty,
  };
}

function parseDisplayQty(raw: string | undefined): number | null {
  if (raw == null || raw.trim() === "") return null;
  const value = Number(raw.trim());
  return Number.isFinite(value) ? value : null;
}