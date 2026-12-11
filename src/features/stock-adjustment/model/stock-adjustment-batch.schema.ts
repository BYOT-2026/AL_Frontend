import { z } from "zod";

import {
  stockAdjustmentCreateRequestSchema,
  type StockAdjustmentCreateRequest,
} from "@/features/stock-adjustment/model/stock-adjustment.types";
import {
  isReductionAdjustmentTag,
  normalizeAdjustmentTagWireValue,
} from "@/lib/settings/adjustment-tag-setting";
import {
  inventoryQtyDelta,
  isNegativeInventoryQty,
  isZeroInventoryQty,
} from "@/lib/inventory/inventory-qty-math";
import {
  createIdempotencyKey,
  idempotencyKeySchema,
} from "@/lib/api/idempotency-key";

const positiveQtyInputPattern = /^\d+(\.\d{1,3})?$/;

export const STOCK_ADJUSTMENT_AFTER_QTY_INVALID_MESSAGE =
  "After adjustment must be greater than zero.";

export const stockAdjustmentLineSchema = z
  .object({
    itemId: z.string(),
    facilityId: z.string(),
    actualQty: z.string(),
    /** Adjustment tag from settings; sent on create when selected. */
    destination: z.string().nullable().optional(),
    remarks: z.string().max(200),
    /** Stable per row until the line is removed or the dialog session resets. */
    idempotencyKey: idempotencyKeySchema,
  })
  .superRefine((line, ctx) => {
    const hasItem = line.itemId.trim() !== "";
    const hasDestination = Boolean(line.destination?.trim());
    const hasAny =
      hasItem ||
      line.facilityId.trim() !== "" ||
      line.actualQty.trim() !== "" ||
      line.remarks.trim() !== "" ||
      hasDestination;
    if (!hasAny) return;

    if (!hasItem) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["itemId"],
        message: "Select an item",
      });
    }
    if (line.facilityId.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["facilityId"],
        message: "Select a location",
      });
    }
    if (line.actualQty.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["actualQty"],
        message: "Enter quantity after adjustment",
      });
    } else if (!positiveQtyInputPattern.test(line.actualQty.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["actualQty"],
        message: "Enter a positive quantity (up to 3 decimal places)",
      });
    } else if (
      isZeroInventoryQty(line.actualQty.trim()) ||
      isNegativeInventoryQty(line.actualQty.trim())
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["actualQty"],
        message: STOCK_ADJUSTMENT_AFTER_QTY_INVALID_MESSAGE,
      });
    }
    if (!hasDestination) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["destination"],
        message: "Select an adjustment tag",
      });
    }
    if (line.remarks.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["remarks"],
        message: "Enter remarks",
      });
    }
  });

export const stockAdjustmentBatchFormSchema = z
  .object({
    adjustmentDate: z
      .string()
      .trim()
      .min(1, "Adjustment date is required")
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date"),
    lines: z.array(stockAdjustmentLineSchema).min(1),
  })
  .superRefine((values, ctx) => {
    const activeLines = values.lines.filter((line) => line.itemId.trim() !== "");
    if (activeLines.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lines"],
        message: "Add at least one adjustment line",
      });
    }
  });

export type StockAdjustmentLineValues = z.infer<typeof stockAdjustmentLineSchema>;
export type StockAdjustmentBatchFormValues = z.infer<
  typeof stockAdjustmentBatchFormSchema
>;

export function createEmptyStockAdjustmentLine(
  defaultFacilityId = ""
): StockAdjustmentLineValues {
  return {
    itemId: "",
    facilityId: defaultFacilityId,
    actualQty: "",
    destination: null,
    remarks: "",
    idempotencyKey: createIdempotencyKey(),
  };
}

export function activeStockAdjustmentLines(
  values: StockAdjustmentBatchFormValues
): StockAdjustmentLineValues[] {
  return values.lines.filter((line) => line.itemId.trim() !== "");
}

export function stockAdjustmentLineHasInvalidAfterQty(
  line: StockAdjustmentLineValues
): boolean {
  if (line.itemId.trim() === "" || line.actualQty.trim() === "") return false;
  if (!positiveQtyInputPattern.test(line.actualQty.trim())) return false;
  return (
    isZeroInventoryQty(line.actualQty) || isNegativeInventoryQty(line.actualQty)
  );
}

export function stockAdjustmentBatchHasInvalidAfterQty(
  lines: StockAdjustmentLineValues[]
): boolean {
  return lines.some(stockAdjustmentLineHasInvalidAfterQty);
}

export type StockAdjustmentLineBuildResult =
  | { ok: true; request: StockAdjustmentCreateRequest }
  | { ok: false; message: string };

export function stockAdjustmentLineToCreateRequest(
  line: StockAdjustmentLineValues,
  systemQty: string
): StockAdjustmentLineBuildResult {
  if (
    isZeroInventoryQty(line.actualQty.trim()) ||
    isNegativeInventoryQty(line.actualQty.trim())
  ) {
    return { ok: false, message: STOCK_ADJUSTMENT_AFTER_QTY_INVALID_MESSAGE };
  }

  const qtyDelta = inventoryQtyDelta(line.actualQty.trim(), systemQty.trim());
  if (qtyDelta === null) {
    return { ok: false, message: "Could not compute adjustment from quantities" };
  }
  if (isZeroInventoryQty(qtyDelta)) {
    return {
      ok: false,
      message: "After adjustment matches before adjustment",
    };
  }

  if (!line.destination?.trim()) {
    return { ok: false, message: "Select an adjustment tag" };
  }

  const remarks = line.remarks.trim();
  if (remarks.length === 0) {
    return { ok: false, message: "Enter remarks" };
  }

  const destinationWire = normalizeAdjustmentTagWireValue(line.destination);
  const reducesStock =
    !isZeroInventoryQty(qtyDelta) && qtyDelta.startsWith("-");
  if (reducesStock && !isReductionAdjustmentTag(destinationWire)) {
    return {
      ok: false,
      message: "Choose Wastage or RTV when reducing stock",
    };
  }
  if (!reducesStock && isReductionAdjustmentTag(destinationWire)) {
    return {
      ok: false,
      message: "Wastage and RTV apply only when stock decreases",
    };
  }

  const reason = remarks;

  const body = {
    facility_id: line.facilityId,
    item_id: line.itemId,
    qty_delta: qtyDelta,
    reason,
    destination: destinationWire,
    idempotency_key: line.idempotencyKey,
  };

  const parsed = stockAdjustmentCreateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid adjustment line",
    };
  }

  return { ok: true, request: parsed.data };
}

/** Calendar date as `YYYY-MM-DD` in local timezone (form + validation wire). */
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

export function stockAdjustmentBatchFormDefaults(
  defaultFacilityId = "",
  lineCount = 1
): StockAdjustmentBatchFormValues {
  return {
    adjustmentDate: todayIsoDateLocal(),
    lines: Array.from({ length: lineCount }, () =>
      createEmptyStockAdjustmentLine(defaultFacilityId)
    ),
  };
}