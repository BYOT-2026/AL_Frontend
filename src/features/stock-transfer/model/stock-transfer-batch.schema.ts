import { z } from "zod";

import {
  stockTransferCreateRequestSchema,
  type StockTransferCreateRequest,
} from "@/features/stock-transfer/model/stock-transfer.types";
import type { InventoryOnHandLookup } from "@/features/stock-adjustment/lib/inventory-on-hand-lookup";
import { resolveOnHandQty } from "@/features/stock-adjustment/lib/inventory-on-hand-lookup";
import {
  isNegativeInventoryQty,
  isZeroInventoryQty,
  wouldDeductionMakeOnHandNegative,
} from "@/lib/inventory/inventory-qty-math";
import {
  createIdempotencyKey,
  idempotencyKeySchema,
} from "@/lib/api/idempotency-key";

const positiveQtyInputPattern = /^\d+(\.\d{1,3})?$/;

export const STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE =
  "Transfer quantity cannot exceed quantity on hand at the source location.";

export const STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE =
  "Quantity must be greater than zero";

export const stockTransferLineSchema = z
  .object({
    itemId: z.string(),
    sourceFacilityId: z.string(),
    destinationFacilityId: z.string(),
    qty: z.string(),
    remarks: z.string().max(200),
    idempotencyKey: idempotencyKeySchema,
  })
  .superRefine((line, ctx) => {
    const hasItem = line.itemId.trim() !== "";
    const hasAny =
      hasItem ||
      line.sourceFacilityId.trim() !== "" ||
      line.destinationFacilityId.trim() !== "" ||
      line.qty.trim() !== "" ||
      line.remarks.trim() !== "";
    if (!hasAny) return;

    if (!hasItem) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["itemId"],
        message: "Select an item",
      });
    }
    if (line.sourceFacilityId.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sourceFacilityId"],
        message: "Select source location",
      });
    }
    if (line.destinationFacilityId.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["destinationFacilityId"],
        message: "Select destination location",
      });
    } else if (
      line.sourceFacilityId.trim() !== "" &&
      line.sourceFacilityId === line.destinationFacilityId
    ) {
      const message = "Source and destination must be different facilities";
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["destinationFacilityId"],
        message,
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["sourceFacilityId"],
        message,
      });
    }
    if (line.qty.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["qty"],
        message: "Enter transfer quantity",
      });
    } else if (!positiveQtyInputPattern.test(line.qty.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["qty"],
        message: "Enter a positive quantity (up to 3 decimal places)",
      });
    } else if (
      isZeroInventoryQty(line.qty.trim()) ||
      isNegativeInventoryQty(line.qty.trim())
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["qty"],
        message: STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE,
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

export const stockTransferBatchFormSchema = z
  .object({
    lines: z.array(stockTransferLineSchema).min(1),
  })
  .superRefine((values, ctx) => {
    const activeLines = values.lines.filter((line) => line.itemId.trim() !== "");
    if (activeLines.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lines"],
        message: "Add at least one transfer line",
      });
    }
  });

export type StockTransferLineValues = z.infer<typeof stockTransferLineSchema>;
export type StockTransferBatchFormValues = z.infer<
  typeof stockTransferBatchFormSchema
>;

export type StockTransferFacilityOption = { value: string; label: string };

/** Options for one facility picker — hides the other side’s facility unless it is the current value. */
export function stockTransferFacilitySelectOptions(
  options: StockTransferFacilityOption[],
  excludeFacilityId: string,
  currentFacilityId: string
): StockTransferFacilityOption[] {
  const exclude = excludeFacilityId.trim();
  if (exclude === "") {
    return options;
  }
  const current = currentFacilityId.trim();
  return options.filter(
    (option) => option.value !== exclude || option.value === current
  );
}

export function createEmptyStockTransferLine(
  defaultSourceFacilityId = "",
  defaultDestinationFacilityId = ""
): StockTransferLineValues {
  return {
    itemId: "",
    sourceFacilityId: defaultSourceFacilityId,
    destinationFacilityId: defaultDestinationFacilityId,
    qty: "",
    remarks: "",
    idempotencyKey: createIdempotencyKey(),
  };
}

export function activeStockTransferLines(
  values: StockTransferBatchFormValues
): StockTransferLineValues[] {
  return values.lines.filter((line) => line.itemId.trim() !== "");
}

export function effectiveStockTransferSourceFacilityId(
  line: StockTransferLineValues,
  defaultSourceFacilityId = ""
): string {
  const raw = line.sourceFacilityId.trim();
  return raw !== "" ? raw : defaultSourceFacilityId.trim();
}

export function stockTransferActiveLineHasZeroQty(
  line: StockTransferLineValues
): boolean {
  if (line.itemId.trim() === "") return false;
  const qty = line.qty.trim();
  if (qty === "") return false;
  if (!positiveQtyInputPattern.test(qty)) return false;
  return isZeroInventoryQty(qty);
}

export function stockTransferBatchHasZeroQty(
  lines: StockTransferLineValues[]
): boolean {
  return lines.some(stockTransferActiveLineHasZeroQty);
}

export function stockTransferLineExceedsSourceOnHand(
  line: StockTransferLineValues,
  sourceOnHandQty: string
): boolean {
  const qty = line.qty.trim();
  if (line.itemId.trim() === "" || qty === "") return false;
  if (!positiveQtyInputPattern.test(qty)) return false;
  if (isZeroInventoryQty(qty) || isNegativeInventoryQty(qty)) return false;
  return wouldDeductionMakeOnHandNegative(sourceOnHandQty, qty);
}

export function stockTransferBatchExceedsSourceOnHand(
  lines: StockTransferLineValues[],
  onHandLookup: InventoryOnHandLookup,
  defaultSourceFacilityId = ""
): boolean {
  return lines.some((line) => {
    if (line.itemId.trim() === "") return false;
    const sourceId = effectiveStockTransferSourceFacilityId(
      line,
      defaultSourceFacilityId
    );
    if (sourceId === "") return false;
    const onHand =
      resolveOnHandQty(onHandLookup, line.itemId, sourceId) ?? "0";
    return stockTransferLineExceedsSourceOnHand(line, onHand);
  });
}

export type StockTransferLineBuildResult =
  | { ok: true; request: StockTransferCreateRequest }
  | { ok: false; message: string };

export function stockTransferLineToCreateRequest(
  line: StockTransferLineValues,
  sourceOnHandQty: string
): StockTransferLineBuildResult {
  if (line.sourceFacilityId === line.destinationFacilityId) {
    return {
      ok: false,
      message: "Source and destination must be different facilities",
    };
  }

  if (stockTransferActiveLineHasZeroQty(line)) {
    return { ok: false, message: STOCK_TRANSFER_QTY_MUST_BE_POSITIVE_MESSAGE };
  }

  if (stockTransferLineExceedsSourceOnHand(line, sourceOnHandQty)) {
    return { ok: false, message: STOCK_TRANSFER_EXCEEDS_ON_HAND_MESSAGE };
  }

  const body = {
    source_facility_id: line.sourceFacilityId,
    destination_facility_id: line.destinationFacilityId,
    item_id: line.itemId,
    qty: line.qty.trim(),
    reason: line.remarks.trim(),
    idempotency_key: line.idempotencyKey,
  };

  const parsed = stockTransferCreateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Invalid transfer line",
    };
  }

  return { ok: true, request: parsed.data };
}

export function stockTransferBatchFormDefaults(
  defaultSourceFacilityId = "",
  defaultDestinationFacilityId = "",
  lineCount = 1
): StockTransferBatchFormValues {
  return {
    lines: Array.from({ length: lineCount }, () =>
      createEmptyStockTransferLine(
        defaultSourceFacilityId,
        defaultDestinationFacilityId
      )
    ),
  };
}