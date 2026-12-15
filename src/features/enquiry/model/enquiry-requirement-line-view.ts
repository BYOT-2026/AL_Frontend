import type { EnquiryLineFormValues } from "@/features/enquiry/model/enquiry-form.schema";
import { enquiryLineHasRequirementCapture } from "@/features/enquiry/model/enquiry-requirement-qty-summary";

function enquiryLineHasExtractedRequirementText(
  line: EnquiryLineFormValues | undefined
): boolean {
  if (!line) return false;
  return Boolean(
    line.extractedItemName?.trim() ||
      line.extractedSkuCode?.trim() ||
      line.extractedQty?.trim()
  );
}

export function viewEnquiryRequirementLine(
  line: EnquiryLineFormValues | undefined
): {
  extractedName: string;
  extractedSku: string;
  extractedQty: string;
  lineMatchStatus: "matched" | "unmatched" | "manual" | null;
  isUnmatched: boolean;
  catalogKey: string;
} {
  const extractedName = line?.extractedItemName?.trim() ?? "";
  const extractedSku = line?.extractedSkuCode?.trim() ?? "";
  const extractedQty = line?.extractedQty?.trim() ?? "";
  const catalogKey = line?.catalogItemKey?.trim() ?? "";
  const qty = line?.qty?.trim() ?? "";
  const hasExtractedText = enquiryLineHasExtractedRequirementText(line);

  if (!hasExtractedText) {
    const isManualEntry = Boolean(catalogKey && qty);
    return {
      extractedName,
      extractedSku,
      extractedQty,
      lineMatchStatus: isManualEntry ? ("manual" as const) : null,
      isUnmatched: false,
      catalogKey,
    };
  }

  const isUnmatched = catalogKey === "";
  const lineMatchStatus = isUnmatched
    ? ("unmatched" as const)
    : ("matched" as const);

  return {
    extractedName,
    extractedSku,
    extractedQty,
    lineMatchStatus,
    isUnmatched,
    catalogKey,
  };
}

export function enquiryLinesShowExtractColumns(
  lines: EnquiryLineFormValues[] | undefined
): boolean {
  return (lines ?? []).some((line) => enquiryLineHasRequirementCapture(line));
}