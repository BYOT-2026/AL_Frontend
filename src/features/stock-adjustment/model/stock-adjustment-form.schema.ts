import { z } from "zod";

import {
  stockAdjustmentCreateRequestSchema,
  type StockAdjustmentCreateRequest,
} from "@/features/stock-adjustment/model/stock-adjustment.types";
import { normalizeAdjustmentTagWireValue } from "@/lib/settings/adjustment-tag-setting";

const qtyDeltaPattern = /^-?\d+(\.\d{1,3})?$/;

export const stockAdjustmentFormSchema = z.object({
  facilityId: z.string().trim().min(1, "Select a facility"),
  itemId: z.string().trim().min(1, "Select an item"),
  qtyDelta: z
    .string()
    .trim()
    .min(1, "Enter a quantity change")
    .refine((value) => qtyDeltaPattern.test(value), {
      message: "Use a number (up to 3 decimal places). Use − for reductions.",
    })
    .refine((value) => value !== "0" && value !== "0.0" && value !== "0.00", {
      message: "Quantity change cannot be zero",
    }),
  reason: z.string().trim().min(1, "Reason is required").max(200),
  destination: z.string().nullable().optional(),
});

export type StockAdjustmentFormValues = z.infer<typeof stockAdjustmentFormSchema>;

export const STOCK_ADJUSTMENT_FORM_DEFAULTS: StockAdjustmentFormValues = {
  facilityId: "",
  itemId: "",
  qtyDelta: "",
  reason: "",
  destination: null,
};

export function stockAdjustmentFormToCreateRequest(
  values: StockAdjustmentFormValues,
  idempotencyKey: string
): StockAdjustmentCreateRequest {
  const body = {
    facility_id: values.facilityId,
    item_id: values.itemId,
    qty_delta: values.qtyDelta,
    reason: values.reason,
    destination:
      values.destination?.trim() ?
        normalizeAdjustmentTagWireValue(values.destination)
      : null,
    idempotency_key: idempotencyKey,
  };
  return stockAdjustmentCreateRequestSchema.parse(body);
}