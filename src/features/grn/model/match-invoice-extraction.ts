import type { InvoiceExtraction } from "@/features/grn/model/invoice-extraction.schema";
import {
  createEmptyGrnLine,
  type GrnFormLineValues,
  type GrnFormValues,
} from "@/features/grn/model/grn-form.schema";
import { grnEligibleStockItems } from "@/features/grn/lib/grn-item-combobox";
import { grnLineHasInvoiceCapture } from "@/features/grn/model/grn-invoice-qty-summary";
import {
  sanitizeGrnInvoicePartNumber,
  stripGrnInvoiceEanEocFromText,
} from "@/features/grn/model/grn-invoice-identifiers";
import type { Item } from "@/features/item/model/item.types";
import { formatInventoryQtyForFormInput } from "@/lib/inventory/format-inventory-qty";

export type SupplierOption = { value: string; label: string };

export type ApplyInvoiceExtractionInput = {
  extraction: InvoiceExtraction;
  supplierOptions: SupplierOption[];
  stockItems: Item[];
  defaultFacilityId: string;
  previous: GrnFormValues;
};

export type ApplyInvoiceExtractionResult = {
  values: GrnFormValues;
  matchedLineCount: number;
  unmatchedLineCount: number;
};

export function applyInvoiceExtraction(
  input: ApplyInvoiceExtractionInput
): ApplyInvoiceExtractionResult {
  const { extraction, supplierOptions, stockItems, defaultFacilityId, previous } =
    input;

  const extractedSupplierName = extraction.supplierName?.trim() || "";
  const matchedSupplierId = matchSupplierId(
    extraction.supplierName,
    supplierOptions
  );
  const supplierId =
    matchedSupplierId ?? (extractedSupplierName ? "" : previous.supplierId);

  let supplierMatchStatus: GrnFormValues["supplierMatchStatus"];
  if (extractedSupplierName) {
    supplierMatchStatus = matchedSupplierId ? "matched" : "unmatched";
  } else {
    supplierMatchStatus = undefined;
  }

  const linesFromInvoice = buildLinesFromExtraction(
    extraction,
    stockItems,
    defaultFacilityId
  );

  const lines =
    linesFromInvoice.length > 0
      ? mergeManualLinesWithInvoiceCapture(previous.lines, linesFromInvoice)
      : previous.lines.length > 0
        ? previous.lines
        : [createEmptyGrnLine(defaultFacilityId)];

  let matchedLineCount = 0;
  let unmatchedLineCount = 0;
  for (const line of lines) {
    if (line.matchStatus === "unmatched") unmatchedLineCount += 1;
    else if (line.itemId.trim()) matchedLineCount += 1;
  }

  return {
    values: {
      supplierId,
      extractedSupplierName: extractedSupplierName || undefined,
      supplierMatchStatus,
      supplierInvoiceNo:
        extraction.invoiceNumber ?? previous.supplierInvoiceNo,
      invoiceDate: extraction.invoiceDate ?? previous.invoiceDate,
      lines,
    },
    matchedLineCount,
    unmatchedLineCount,
  };
}

/** Manual rows (no OCR metadata) entered before invoice capture — keep them above invoice lines. */
function mergeManualLinesWithInvoiceCapture(
  previousLines: GrnFormLineValues[],
  linesFromInvoice: GrnFormLineValues[]
): GrnFormLineValues[] {
  const manualLines = previousLines.filter(
    (line) =>
      !grnLineHasInvoiceCapture(line) &&
      line.itemId.trim() !== "" &&
      line.qty.trim() !== ""
  );
  if (manualLines.length === 0) {
    return linesFromInvoice;
  }
  return [...manualLines, ...linesFromInvoice];
}

function buildLinesFromExtraction(
  extraction: InvoiceExtraction,
  stockItems: Item[],
  defaultFacilityId: string
): GrnFormLineValues[] {
  const catalog = grnEligibleStockItems(stockItems);
  return extraction.lines
    .filter((line) => line.description.trim() !== "")
    .map((line) => {
      const matchedItem = matchStockItem(catalog, line);
      if (matchedItem) {
        return {
          itemId: matchedItem.id,
          facilityId: defaultFacilityId,
          qty: formatInventoryQtyForFormInput(line.quantity),
          invoiceLabel: line.description,
          supplierCode:
            sanitizeGrnInvoicePartNumber(line.supplierCode) ?? undefined,
          invoiceQty: line.quantity ?? undefined,
          matchStatus: "matched" as const,
        };
      }
      const extractedQty = line.quantity?.trim() ?? "";
      return {
        itemId: "",
        facilityId: defaultFacilityId,
        qty: "",
        invoiceLabel: line.description,
        supplierCode:
          sanitizeGrnInvoicePartNumber(line.supplierCode) ?? undefined,
        invoiceQty: extractedQty || undefined,
        matchStatus: "unmatched" as const,
      };
    });
}

export function matchSupplierId(
  supplierName: string | null,
  options: SupplierOption[]
): string | null {
  if (!supplierName?.trim()) return null;
  const needle = normalizeMatchText(supplierName);
  if (!needle) return null;

  const exact = options.find(
    (option) => normalizeMatchText(option.label) === needle
  );
  if (exact) return exact.value;

  const contains = options.find((option) => {
    const hay = normalizeMatchText(option.label);
    return hay.includes(needle) || needle.includes(hay);
  });
  return contains?.value ?? null;
}

export function matchStockItem(
  items: Item[],
  line: { description: string; supplierCode: string | null }
): Item | null {
  const partNumber = sanitizeGrnInvoicePartNumber(line.supplierCode);
  if (partNumber) {
    const byCode = items.find(
      (item) =>
        item.skuCode?.trim().toLowerCase() === partNumber.toLowerCase()
    );
    if (byCode) return byCode;
  }

  const description = normalizeMatchText(line.description);
  if (!description) return null;

  const exactName = items.find(
    (item) => normalizeMatchText(item.skuName) === description
  );
  if (exactName) return exactName;

  const tokenHit = items.find((item) => {
    const name = normalizeMatchText(item.skuName);
    return (
      name.includes(description) ||
      description.includes(name) ||
      tokenOverlapScore(name, description) >= 0.6
    );
  });
  return tokenHit ?? null;
}

function normalizeMatchText(value: string): string {
  return stripGrnInvoiceEanEocFromText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function tokenOverlapScore(a: string, b: string): number {
  const tokensA = new Set(a.split(" ").filter(Boolean));
  const tokensB = new Set(b.split(" ").filter(Boolean));
  if (tokensA.size === 0 || tokensB.size === 0) return 0;
  let shared = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) shared += 1;
  }
  return shared / Math.max(tokensA.size, tokensB.size);
}