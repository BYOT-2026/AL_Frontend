import { z } from "zod";
import type { components } from "@/lib/api-types";

type Schemas = components["schemas"];

const returnLineSchema = z.object({
  id: z.string(),
  item_id: z.string(),
  item_name: z.string(),
  uom: z.string().nullable(),
  facility_id: z.string(),
  facility_name: z.string(),
  qty: z.string(),
  source_type: z.enum([
    "dc_line",
    "sample_line",
    "service_accessory",
    "final_order_line",
  ]),
  source_id: z.string(),
  source_document_number: z.string().nullable(),
});

export const salesOrderReturnSchema = z.object({
  id: z.string(),
  sales_order_id: z.string(),
  reference_id: z.string(),
  final_order_id: z.string().nullable(),
  return_number: z.string(),
  kind: z.enum(["material_return", "sales_return"]),
  status: z.enum(["pending_approval", "approved", "rejected"]),
  return_date: z.string(),
  remarks: z.string().nullable(),
  created_at: z.string(),
  decided_at: z.string().nullable(),
  decided_by: z.string().nullable(),
  decision_reason: z.string().nullable(),
  approval_id: z.string().nullable(),
  lines: z.array(returnLineSchema),
}) satisfies z.ZodType<Schemas["StockReturnResponse"]>;

export const salesOrderReturnListSchema = z.object({
  items: z.array(salesOrderReturnSchema),
  total: z.number(),
  limit: z.number(),
  offset: z.number(),
}) satisfies z.ZodType<Schemas["StockReturnListResponse"]>;

export type SalesOrderReturn = z.infer<typeof salesOrderReturnSchema>;
export type SalesOrderReturnLine = z.infer<typeof returnLineSchema>;
