import { z } from "zod";

import {
  inventoryQtyDelta,
  isPositiveInventoryQty,
  isZeroInventoryQty,
  sanitizePositiveInventoryQtyInput,
  sumInventoryQtyStrings,
} from "@/lib/inventory/inventory-qty-math";

export const quotationSplitLineFormSchema = z.object({
  clientKey: z.string(),
  serverSplitId: z.string().optional(),
  splitKey: z.string(),
  splitQty: z.string(),
  remarks: z.string().optional(),
});

export const quotationServiceItemFormSchema = z.object({
  clientKey: z.string(),
  serverServiceItemId: z.string().optional(),
  catalogItemKey: z.string(),
  qty: z.string(),
});

export const quotationLineFormSchema = z.object({
  clientKey: z.string(),
  serverLineId: z.string().optional(),
  catalogItemKey: z.string().optional(),
  qty: z.string(),
  unitPrice: z.string(),
  uom: z.string().optional(),
  stockOnHand: z.string().optional(),
  lineTotal: z.string().optional(),
  /** Line / split remarks (UI + export; not on OpenAPI quotation items yet). */
  remarks: z.string().optional(),
  /** When false, this is a service line: tagged accessories (`serviceItems`) instead of stock qty/price. */
  maintainStock: z.boolean().optional(),
  serviceItems: z.array(quotationServiceItemFormSchema).optional(),
  splits: z.array(quotationSplitLineFormSchema),
});

export const quotationFormSchema = z.object({
  enableSplit: z.boolean(),
  termsAndConditions: z.string().optional(),
  reason: z.string().max(2000).optional(),
  lines: z.array(quotationLineFormSchema).min(1, "Add at least one item"),
});

export type QuotationFormValues = z.infer<typeof quotationFormSchema>;
export type QuotationLineFormValues = z.infer<typeof quotationLineFormSchema>;
export type QuotationSplitLineFormValues = z.infer<
  typeof quotationSplitLineFormSchema
>;
export type QuotationServiceItemFormValues = z.infer<
  typeof quotationServiceItemFormSchema
>;

export const QUOTATION_FORM_DEFAULTS: QuotationFormValues = {
  enableSplit: false,
  termsAndConditions: "",
  reason: "",
  lines: [],
};

export const CREATE_QUOTATION_FORM_ID = "create-quotation-form";

export function createEmptyQuotationLine(): QuotationLineFormValues {
  return {
    clientKey: crypto.randomUUID(),
    qty: "",
    unitPrice: "",
    remarks: "",
    maintainStock: true,
    serviceItems: [],
    splits: [],
  };
}

export function createEmptyQuotationServiceItem(): QuotationServiceItemFormValues {
  return {
    clientKey: crypto.randomUUID(),
    catalogItemKey: "",
    qty: "",
  };
}

export function createEmptyQuotationSplitLine(): QuotationSplitLineFormValues {
  return {
    clientKey: crypto.randomUUID(),
    splitKey: "",
    splitQty: "1",
    remarks: "",
  };
}

export function sanitizeQuotationLineQtyInput(value: string): string {
  return sanitizePositiveInventoryQtyInput(value);
}

export function sanitizeQuotationLinePriceInput(value: string): string {
  let next = value.replace(/-/g, "").replace(/[^\d.]/g, "");
  const firstDot = next.indexOf(".");
  if (firstDot === -1) return next;
  const whole = next.slice(0, firstDot);
  const fraction = next
    .slice(firstDot + 1)
    .replace(/\./g, "")
    .slice(0, 2);
  if (next.includes(".") && fraction.length === 0 && !next.endsWith(".")) {
    return whole;
  }
  return `${whole}.${fraction}`;
}

export function isQuotationUnitPriceForSave(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === "") return false;
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return false;
  const amount = Number(trimmed);
  return Number.isFinite(amount) && amount >= 0;
}

/** Parent line qty minus sum of split qtys (wire format), or null when not applicable. */
export function quotationFormLineSplitBalanceWire(
  line: QuotationLineFormValues
): string | null {
  if (line.maintainStock === false) return null;
  const key = line.catalogItemKey?.trim() ?? "";
  if (!key) return null;
  const parentQty = line.qty.trim();
  if (!isPositiveInventoryQty(parentQty)) return null;
  const splitSum =
    sumInventoryQtyStrings(line.splits.map((split) => split.splitQty)) ?? "0";
  return inventoryQtyDelta(parentQty, splitSum);
}

function quotationLineHasSplitRows(line: QuotationLineFormValues): boolean {
  return line.splits.some(
    (split) =>
      split.splitKey.trim() !== "" ||
      isPositiveInventoryQty(split.splitQty.trim())
  );
}

function quotationLineIsCompleteForSave(
  line: QuotationLineFormValues
): boolean {
  const key = line.catalogItemKey?.trim() ?? "";
  if (!key) return false;
  if (!isQuotationUnitPriceForSave(line.unitPrice)) return false;
  if (line.maintainStock === false) {
    const tagged = (line.serviceItems ?? []).filter((row) =>
      row.catalogItemKey.trim()
    );
    if (tagged.length === 0) return false;
    return tagged.every((row) => isPositiveInventoryQty(row.qty.trim()));
  }
  return isPositiveInventoryQty(line.qty.trim());
}

export function quotationSaveValidationToastMessage(error: z.ZodError): string {
  const issues = error.issues;
  const fieldIssue = issues.find((issue) => issue.path.length > 1);
  if (fieldIssue) return fieldIssue.message;
  return issues[0]?.message ?? "Fix the form before saving";
}

export const quotationSaveFormSchema = quotationFormSchema.superRefine(
  (data, ctx) => {
    const anyCatalogKeySelected = data.lines.some(
      (line) => (line.catalogItemKey?.trim() ?? "") !== ""
    );

    for (let i = 0; i < data.lines.length; i += 1) {
      const line = data.lines[i]!;
      const key = line.catalogItemKey?.trim() ?? "";
      if (!key) {
        const priceSet = isQuotationUnitPriceForSave(line.unitPrice);
        const qtyTrim = line.qty.trim();
        const qtyNeedsItem = isPositiveInventoryQty(qtyTrim);
        const hasFilledLineBelow = data.lines
          .slice(i + 1)
          .some((next) => (next.catalogItemKey?.trim() ?? "") !== "");
        if (priceSet || qtyNeedsItem || hasFilledLineBelow) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Select an item",
            path: ["lines", i, "catalogItemKey"],
          });
        }
        continue;
      }

      if (line.maintainStock === false) {
        const tagged = (line.serviceItems ?? []).filter((row) =>
          row.catalogItemKey.trim()
        );
        if (tagged.length === 0) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Tag at least one accessory",
            path: ["lines", i, "serviceItems"],
          });
        } else {
          for (let j = 0; j < tagged.length; j += 1) {
            if (!isPositiveInventoryQty(tagged[j]!.qty)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Enter quantity for each accessory",
                path: ["lines", i, "serviceItems", j, "qty"],
              });
            }
          }
        }
        if (!isQuotationUnitPriceForSave(line.unitPrice)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Enter unit price",
            path: ["lines", i, "unitPrice"],
          });
        }
        continue;
      }

      if (!isPositiveInventoryQty(line.qty.trim())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter quantity greater than zero",
          path: ["lines", i, "qty"],
        });
      }
      if (!isQuotationUnitPriceForSave(line.unitPrice)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter unit price",
          path: ["lines", i, "unitPrice"],
        });
      }
    }

    const hasCompleteLine = data.lines.some(quotationLineIsCompleteForSave);
    if (!hasCompleteLine && !anyCatalogKeySelected) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select at least one item.",
        path: ["lines"],
      });
    }
    if (!data.enableSplit) return;
    for (let i = 0; i < data.lines.length; i += 1) {
      const line = data.lines[i]!;
      const key = line.catalogItemKey?.trim() ?? "";
      if (!key || line.maintainStock === false || !isPositiveInventoryQty(line.qty)) {
        continue;
      }
      for (let j = 0; j < line.splits.length; j += 1) {
        const split = line.splits[j]!;
        if (!split.splitKey.trim()) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Select a split name",
            path: ["lines", i, "splits", j, "splitKey"],
          });
        }
        if (!isPositiveInventoryQty(split.splitQty)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Enter split quantity",
            path: ["lines", i, "splits", j, "splitQty"],
          });
        }
      }
    }
  }
);

function quotationFormSchemaWithSplitBalanceGate(zeroBalanceMessage: string) {
  return quotationSaveFormSchema.superRefine((data, ctx) => {
    if (!data.enableSplit) return;
    for (let i = 0; i < data.lines.length; i += 1) {
      const line = data.lines[i]!;
      if (!quotationLineHasSplitRows(line)) continue;
      const balance = quotationFormLineSplitBalanceWire(line);
      if (balance === null) continue;
      if (!isZeroInventoryQty(balance)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: zeroBalanceMessage,
          path: ["lines", i, "splits"],
        });
      }
    }
  });
}

export const quotationSubmitFormSchema = quotationFormSchemaWithSplitBalanceGate(
  "Split balance must be zero before submitting"
);

export const quotationDownloadFormSchema = quotationFormSchemaWithSplitBalanceGate(
  "Split balance must be zero before downloading"
);