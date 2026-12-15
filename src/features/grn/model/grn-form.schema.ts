import { z } from "zod";

import type { GrnLineRequestDto } from "@/features/grn/model/grn.types";
import { createIdempotencyKey } from "@/lib/api/idempotency-key";
import { isZeroInventoryQty } from "@/lib/inventory/inventory-qty-math";

const positiveQtyInputPattern = /^\d+(\.\d{1,3})?$/;

export const CREATE_GRN_FORM_ID = "create-grn-form";

export const grnLineMatchStatusSchema = z.enum(["matched", "unmatched"]);

export const grnFormLineSchema = z
  .object({
    itemId: z.string(),
    facilityId: z.string(),
    qty: z.string(),
    /** Invoice OCR label when the line came from capture. */
    invoiceLabel: z.string().optional(),
    supplierCode: z.string().optional(),
    invoiceQty: z.string().optional(),
    matchStatus: grnLineMatchStatusSchema.optional(),
  })
  .superRefine((line, ctx) => {
    const excludedUnmatched =
      line.matchStatus === "unmatched" && line.itemId.trim() === "";
    if (excludedUnmatched) return;

    const hasItem = line.itemId.trim() !== "";
    const hasFacility = line.facilityId.trim() !== "";
    const hasQty = line.qty.trim() !== "";
    const hasAny = hasItem || hasFacility || hasQty;
    if (!hasAny) return;

    if (!hasItem) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["itemId"],
        message: "Select an item",
      });
    }
    if (!hasFacility) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["facilityId"],
        message: "Select a facility",
      });
    }
    if (line.qty.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["qty"],
        message: "Enter quantity",
      });
    } else if (!positiveQtyInputPattern.test(line.qty.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["qty"],
        message: "Enter a positive quantity (up to 3 decimal places)",
      });
    } else if (isZeroInventoryQty(line.qty.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["qty"],
        message: "Quantity must be greater than zero",
      });
    }
  });

export const grnSupplierMatchStatusSchema = z.enum(["matched", "unmatched"]);

export const grnFormSchema = z
  .object({
    supplierId: z.string().trim().min(1, "Select a supplier"),
    /** Supplier name read from invoice capture (display only). */
    extractedSupplierName: z.string().optional(),
    supplierMatchStatus: grnSupplierMatchStatusSchema.optional(),
    supplierInvoiceNo: z
      .string()
      .trim()
      .min(1, "Supplier invoice number is required")
      .max(120),
    invoiceDate: z.string().trim().min(1, "Invoice date is required"),
    lines: z.array(grnFormLineSchema).min(1),
  })
  .superRefine((data, ctx) => {
    if (grnFormToApiLines(data.lines).length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lines"],
        message: "Add at least one line with item, facility, and quantity",
      });
    }

    const duplicateKeys = findGrnDuplicateItemFacilityKeys(data.lines);
    if (duplicateKeys.size === 0) return;

    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["lines"],
      message: GRN_DUPLICATE_ITEM_FACILITY_MESSAGE,
    });

    data.lines.forEach((line, index) => {
      if (!grnLineIncludedInPayload(line)) return;
      if (!duplicateKeys.has(grnLineItemFacilityKey(line))) return;
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lines", index, "itemId"],
        message: GRN_DUPLICATE_ITEM_FACILITY_MESSAGE,
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lines", index, "facilityId"],
        message: GRN_DUPLICATE_ITEM_FACILITY_MESSAGE,
      });
    });
  });

export type GrnFormValues = z.infer<typeof grnFormSchema>;
export type GrnFormLineValues = z.infer<typeof grnFormLineSchema>;

export function createEmptyGrnLine(defaultFacilityId = ""): GrnFormLineValues {
  return {
    itemId: "",
    facilityId: defaultFacilityId,
    qty: "",
  };
}

export function grnFormDefaults(defaultFacilityId = ""): GrnFormValues {
  return {
    supplierId: "",
    supplierInvoiceNo: "",
    invoiceDate: todayIsoDateLocal(),
    lines: [createEmptyGrnLine(defaultFacilityId)],
  };
}

export function activeGrnLines(lines: GrnFormLineValues[]): GrnFormLineValues[] {
  return lines.filter(
    (line) =>
      line.itemId.trim() !== "" ||
      line.facilityId.trim() !== "" ||
      line.qty.trim() !== ""
  );
}

/** Lines included when creating or updating a GRN (matches API payload rules). */
export function grnLineIncludedInPayload(line: GrnFormLineValues): boolean {
  const excludedUnmatched =
    line.matchStatus === "unmatched" && line.itemId.trim() === "";
  if (excludedUnmatched) return false;
  if (!line.itemId.trim() || !line.facilityId.trim()) return false;
  if (line.qty.trim() === "" || isZeroInventoryQty(line.qty)) return false;
  return true;
}

export const GRN_DUPLICATE_ITEM_FACILITY_MESSAGE =
  "Each item can only appear once per facility on a GRN. Combine quantities on one line or choose a different facility.";

export function grnLineItemFacilityKey(line: GrnFormLineValues): string {
  return `${line.itemId.trim()}:${line.facilityId.trim()}`;
}

export function findGrnDuplicateItemFacilityKeys(
  lines: GrnFormLineValues[]
): Set<string> {
  const counts = new Map<string, number>();
  for (const line of lines) {
    if (!grnLineIncludedInPayload(line)) continue;
    const key = grnLineItemFacilityKey(line);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return new Set(
    [...counts.entries()]
      .filter(([, count]) => count > 1)
      .map(([key]) => key)
  );
}

export function grnFormToApiLines(lines: GrnFormLineValues[]): GrnLineRequestDto[] {
  const apiLines: GrnLineRequestDto[] = [];

  for (const line of activeGrnLines(lines)) {
    if (!grnLineIncludedInPayload(line)) continue;
    apiLines.push({
      item_id: line.itemId,
      facility_id: line.facilityId,
      qty: line.qty.trim(),
    });
  }

  return apiLines;
}

export function createGrnIdempotencyKey(): string {
  return createIdempotencyKey();
}

/** Calendar date as `YYYY-MM-DD` in local timezone (invoice_date wire). */
export function formatIsoDateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseIsoDateLocal(value: string): Date | undefined {
  const trimmed = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return undefined;
  const [year, month, day] = trimmed.split("-").map((part) => Number(part));
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day)
  ) {
    return undefined;
  }
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined;
  }
  return date;
}

export function todayIsoDateLocal(): string {
  return formatIsoDateLocal(new Date());
}