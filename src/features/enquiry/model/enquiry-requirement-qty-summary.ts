import type { EnquiryLineFormValues } from "@/features/enquiry/model/enquiry-form.schema";
import {
  isPositiveInventoryQty,
  sumInventoryQtyStrings,
} from "@/lib/inventory/inventory-qty-math";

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
  /** Display / KPI totals — wire-format strings (no JS number rounding). */
  extractedQty: string;
  requirementQty: string;
  excludedQty: string;
};

const ZERO_QTY = "0";

export function summarizeEnquiryRequirementQty(
  lines: EnquiryLineFormValues[]
): EnquiryRequirementQtySummary {
  let totalItemCount = 0;
  let matchedItemCount = 0;
  let unmatchedItemCount = 0;
  const extractedQtyParts: string[] = [];
  const requirementQtyParts: string[] = [];
  const excludedQtyParts: string[] = [];

  for (const line of lines) {
    if ((line.catalogItemKey?.trim() ?? "") !== "") {
      totalItemCount += 1;
    }

    const extractLineQty = line.extractedQty?.trim() || undefined;
    const requirementLineQty = line.qty.trim() || undefined;

    if (isEnquiryRequirementLineUnmatched(line)) {
      unmatchedItemCount += 1;
      const excludedLineQty = extractLineQty ?? requirementLineQty;
      if (excludedLineQty) {
        extractedQtyParts.push(excludedLineQty);
        excludedQtyParts.push(excludedLineQty);
      }
      continue;
    }

    if (isEnquiryRequirementLineMatched(line)) {
      matchedItemCount += 1;
    }

    if (extractLineQty) {
      extractedQtyParts.push(extractLineQty);
    } else if (requirementLineQty) {
      extractedQtyParts.push(requirementLineQty);
    }

    if (
      (line.catalogItemKey?.trim() ?? "") &&
      requirementLineQty &&
      isPositiveInventoryQty(requirementLineQty)
    ) {
      requirementQtyParts.push(requirementLineQty);
    }
  }

  return {
    totalItemCount,
    matchedItemCount,
    unmatchedItemCount,
    extractedQty: sumInventoryQtyStrings(extractedQtyParts) ?? ZERO_QTY,
    requirementQty: sumInventoryQtyStrings(requirementQtyParts) ?? ZERO_QTY,
    excludedQty: sumInventoryQtyStrings(excludedQtyParts) ?? ZERO_QTY,
  };
}