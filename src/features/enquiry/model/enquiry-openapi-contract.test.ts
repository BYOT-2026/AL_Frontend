import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  enquiryCreateRequestSchema,
  enquiryDetailResponseDtoSchema,
  enquiryFinalItemRequestSchema,
  enquiryGetItemResponseDtoSchema,
  enquiryGetResponseDtoSchema,
  enquiryMediaFileDtoSchema,
  enquiryItemCreateRequestSchema,
  enquiryItemEditRequestSchema,
  enquiryItemResponseDtoSchema,
  enquiryItemsRequestSchema,
  enquiryListItemResponseDtoSchema,
  enquiryListResponseDtoSchema,
  enquiryLookupResponseDtoSchema,
  enquiryResponseDtoSchema,
  enquirySubmitResponseDtoSchema,
  enquiryUpdateRequestSchema,
  requirementUploadResponseDtoSchema,
} from "@/features/enquiry/model/enquiry.types";

/** Property keys from `GET http://localhost:8080/openapi.json` (enquiry-related). */
const OPENAPI_KEYS = {
  EnquiryCreateRequest: [
    "backup_executive",
    "customer_id",
    "enquiry_date",
    "lead_id",
    "mobile_number",
    "reason",
    "referred_by",
    "sales_executive",
    "status",
    "is_pos_sale",
  ],
  EnquiryUpdateRequest: [
    "backup_executive",
    "customer_id",
    "enquiry_date",
    "items",
    "lead_id",
    "mobile_number",
    "reason",
    "referred_by",
    "sales_executive",
    "status",
    "is_pos_sale",
  ],
  EnquiryItemEditRequest: [
    "id",
    "is_deleted",
    "matched_item_id",
    "matched_temp_item_id",
    "qty",
  ],
  EnquiryItemCreateRequest: [
    "matched_item_id",
    "matched_temp_item_id",
    "qty",
  ],
  EnquiryFinalItemRequest: [
    "id",
    "matched_item_id",
    "matched_temp_item_id",
    "qty",
  ],
  EnquiryItemsRequest: ["items"],
  EnquiryItemResponse: [
    "extracted_item_name",
    "extracted_qty",
    "extracted_sku_code",
    "id",
    "is_deleted",
    "line_number",
    "matched_item_id",
    "matched_temp_item_id",
    "matching_status",
    "qty",
  ],
  EnquiryGetItemResponse: [
    "brand",
    "extracted_item_name",
    "extracted_qty",
    "extracted_sku_code",
    "id",
    "is_deleted",
    "item_type",
    "line_number",
    "matched_item_id",
    "matched_temp_item_id",
    "matching_status",
    "qty",
    "type_of_supply",
    "uom",
  ],
  EnquiryResponse: [
    "backup_executive",
    "created_at",
    "customer_id",
    "enquiry_date",
    "enquiry_number",
    "id",
    "lead_id",
    "mobile_number",
    "reason",
    "ref_name",
    "reference_id",
    "referred_by",
    "sales_executive",
    "status",
    "updated_at",
    "is_pos_sale",
  ],
  MediaFileResponse: ["filename", "type", "url"],
  EnquiryGetResponse: [
    "backup_executive",
    "created_at",
    "customer_id",
    "enquiry_date",
    "enquiry_number",
    "id",
    "items",
    "lead_id",
    "media_files",
    "mobile_number",
    "reason",
    "ref_name",
    "reference_id",
    "referred_by",
    "sales_executive",
    "status",
    "updated_at",
    "is_pos_sale",
  ],
  EnquiryDetailResponse: [
    "backup_executive",
    "created_at",
    "customer_id",
    "enquiry_date",
    "enquiry_number",
    "id",
    "items",
    "lead_id",
    "mobile_number",
    "reason",
    "ref_name",
    "reference_id",
    "referred_by",
    "sales_executive",
    "status",
    "updated_at",
    "is_pos_sale",
  ],
  EnquirySubmitResponse: [
    "backup_executive",
    "created_at",
    "customer_id",
    "enquiry_date",
    "enquiry_number",
    "id",
    "items",
    "lead_id",
    "mobile_number",
    "quotation_id",
    "reason",
    "ref_name",
    "reference_id",
    "referred_by",
    "sales_executive",
    "status",
    "updated_at",
    "is_pos_sale",
  ],
  EnquiryListItemResponse: [
    "backup_executive",
    "backup_executive_names",
    "created_at",
    "customer_id",
    "customer_name",
    "enquiry_date",
    "enquiry_number",
    "id",
    "lead_id",
    "lead_name",
    "mobile_number",
    "reason",
    "reference_id",
    "referred_by",
    "sales_executive",
    "sales_executive_name",
    "status",
    "updated_at",
  ],
  EnquiryListResponse: ["items", "limit", "offset", "total"],
  RequirementUploadResponse: [
    "extraction_id",
    "items",
    "status",
    "timed_out",
  ],
  EnquiryLookupResponse: [
    "enquiry_number", "id", "quotation_id", "quotation_number",
  ],
} as const;

function schemaKeys(schema: z.ZodType): string[] {
  if (schema instanceof z.ZodObject) {
    return Object.keys(schema.shape).sort();
  }
  throw new Error("Expected ZodObject");
}

const OPTIONAL_HEADER_DISPLAY_FIELDS = [
  "backup_executive_names",
  "customer_name",
  "lead_name",
  "sales_executive_name",
];

function expectKeys(
  schema: z.ZodType,
  openapiName: keyof typeof OPENAPI_KEYS,
  optionalFields: readonly string[] = []
) {
  expect(schemaKeys(schema)).toEqual(
    [...OPENAPI_KEYS[openapiName], ...optionalFields].sort()
  );
  if (schema instanceof z.ZodObject) {
    for (const field of optionalFields) {
      expect(schema.shape[field].safeParse(undefined).success).toBe(true);
    }
  }
}

describe("enquiry Zod schemas match OpenAPI property keys", () => {
  it("request bodies", () => {
    expectKeys(enquiryCreateRequestSchema, "EnquiryCreateRequest");
    expectKeys(enquiryUpdateRequestSchema, "EnquiryUpdateRequest");
    expectKeys(enquiryItemEditRequestSchema, "EnquiryItemEditRequest");
    expectKeys(enquiryItemCreateRequestSchema, "EnquiryItemCreateRequest");
    expectKeys(enquiryFinalItemRequestSchema, "EnquiryFinalItemRequest");
    expectKeys(enquiryItemsRequestSchema, "EnquiryItemsRequest");
  });

  it("responses", () => {
    expectKeys(enquiryItemResponseDtoSchema, "EnquiryItemResponse");
    expectKeys(enquiryGetItemResponseDtoSchema, "EnquiryGetItemResponse");
    expectKeys(enquiryResponseDtoSchema, "EnquiryResponse", OPTIONAL_HEADER_DISPLAY_FIELDS);
    expectKeys(enquiryMediaFileDtoSchema, "MediaFileResponse");
    expectKeys(enquiryGetResponseDtoSchema, "EnquiryGetResponse", OPTIONAL_HEADER_DISPLAY_FIELDS);
    expectKeys(enquiryDetailResponseDtoSchema, "EnquiryDetailResponse", OPTIONAL_HEADER_DISPLAY_FIELDS);
    expectKeys(enquirySubmitResponseDtoSchema, "EnquirySubmitResponse", OPTIONAL_HEADER_DISPLAY_FIELDS);
    expectKeys(enquiryListItemResponseDtoSchema, "EnquiryListItemResponse");
    expectKeys(enquiryListResponseDtoSchema, "EnquiryListResponse");
    expectKeys(requirementUploadResponseDtoSchema, "RequirementUploadResponse");
    expectKeys(enquiryLookupResponseDtoSchema, "EnquiryLookupResponse");
  });
});