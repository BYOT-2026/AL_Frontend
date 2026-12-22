import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  quotationDetailResponseDtoSchema,
  quotationItemResponseDtoSchema,
  quotationListItemResponseDtoSchema,
  quotationListResponseDtoSchema,
  splitResponseDtoSchema,
  stockBalanceResponseDtoSchema,
} from "@/features/quotation/model/quotation.types";
import { referenceInputSchema } from "@/features/quotation/model/quotation-wire.schema";

/** Property keys from `GET http://localhost:8080/openapi.json` (quotation-related). */
const OPENAPI_KEYS = {
  ReferenceInput: [
    "sales_executive",
    "backup_executive",
    "lead_id",
    "customer_id",
    "mobile_number",
    "referred_by",
    "is_pos_sale",
  ],
  QuotationDetailResponse: [
    "id",
    "quotation_number",
    "status",
    "reference_id",
    "enquiry_id",
    "ref_name",
    "sales_executive",
    "backup_executive",
    "lead_id",
    "customer_id",
    "mobile_number",
    "referred_by",
    "is_credited",
    "is_pos_sale",
    "terms_and_conditions",
    "reason",
    "created_at",
    "updated_at",
    "items",
    "sales_order_id",
  ],
  QuotationItemResponse: [
    "id",
    "line_number",
    "item_id",
    "temp_item_id",
    "sku_code",
    "item_name",
    "brand",
    "uom",
    "item_type",
    "type_of_supply",
    "qty",
    "unit_price",
    "line_total",
    "converted_qty",
    "remarks",
    "no_of_sub_items",
    "stock",
  ],
  QuotationListItemResponse: [
    "id",
    "quotation_number",
    "status",
    "reference_id",
    "enquiry_id",
    "enquiry_number",
    "sales_executive",
    "sales_executive_name",
    "backup_executive",
    "backup_executive_names",
    "lead_id",
    "lead_name",
    "customer_id",
    "customer_name",
    "mobile_number",
    "reason",
    "created_at",
    "updated_at",
  ],
  QuotationListResponse: ["items", "limit", "offset", "total"],
  StockBalanceResponse: ["facility_id", "facility_name", "on_hand"],
  SplitResponse: ["id", "split_key", "split_value"],
} as const;

function schemaKeys(schema: z.ZodType): string[] {
  if (schema instanceof z.ZodObject) {
    return Object.keys(schema.shape).sort();
  }
  throw new Error("Expected ZodObject");
}

function expectKeys(schema: z.ZodType, openapiName: keyof typeof OPENAPI_KEYS) {
  expect(schemaKeys(schema)).toEqual([...OPENAPI_KEYS[openapiName]].sort());
}

describe("quotation Zod schemas match OpenAPI property keys", () => {
  it("create wire", () => {
    expectKeys(referenceInputSchema, "ReferenceInput");
  });

  it("responses", () => {
    expectKeys(stockBalanceResponseDtoSchema, "StockBalanceResponse");
    expectKeys(splitResponseDtoSchema, "SplitResponse");
    expectKeys(quotationItemResponseDtoSchema, "QuotationItemResponse");
    expectKeys(quotationDetailResponseDtoSchema, "QuotationDetailResponse");
    expectKeys(quotationListItemResponseDtoSchema, "QuotationListItemResponse");
    expectKeys(quotationListResponseDtoSchema, "QuotationListResponse");
  });
});