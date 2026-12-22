import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

const qtyWire = z.union([z.string(), z.number()]).nullable().optional();

export const enquiryItemResponseDtoSchema = z.object({
  id: apiIdSchema,
  line_number: z.number(),
  extracted_item_name: z.string().nullable(),
  extracted_sku_code: z.string().nullable(),
  extracted_qty: z.string().nullable(),
  matched_item_id: apiIdSchema.nullable(),
  matched_temp_item_id: apiIdSchema.nullable(),
  qty: z.string().nullable(),
  matching_status: z.string(),
  is_deleted: z.boolean(),
});

export const enquiryGetItemResponseDtoSchema =
  enquiryItemResponseDtoSchema.extend({
    brand: z.string().nullable(),
    uom: z.string().nullable(),
    item_type: z.string().nullable(),
    type_of_supply: z.string().nullable(),
  });

const enquiryHeaderWireSchema = {
  id: apiIdSchema,
  enquiry_number: z.string(),
  enquiry_date: z.string(),
  status: z.string(),
  referred_by: z.string().nullable(),
  reason: z.string().nullable(),
  reference_id: apiIdSchema,
  sales_executive: apiIdSchema.nullable(),
  backup_executive: z.array(apiIdSchema).nullable(),
  lead_id: apiIdSchema.nullable(),
  customer_id: apiIdSchema.nullable(),
  lead_name: z.string().nullable().optional(),
  customer_name: z.string().nullable().optional(),
  sales_executive_name: z.string().nullable().optional(),
  backup_executive_names: z.array(z.string().nullable()).nullable().optional(),
  mobile_number: z.string().nullable(),
  is_pos_sale: z.boolean().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
};

export const enquiryMediaFileDtoSchema = z.object({
  url: z.string(),
  type: z.string(),
  filename: z.string().nullable(),
});

export const enquiryGetResponseDtoSchema = z.object({
  ...enquiryHeaderWireSchema,
  ref_name: z.string(),
  items: z.array(enquiryGetItemResponseDtoSchema),
  media_files: z.array(enquiryMediaFileDtoSchema),
});

export const enquiryDetailResponseDtoSchema = z.object({
  id: apiIdSchema,
  enquiry_number: z.string(),
  enquiry_date: z.string(),
  status: z.string(),
  referred_by: z.string().nullable(),
  reason: z.string().nullable(),
  reference_id: apiIdSchema,
  ref_name: z.string(),
  sales_executive: apiIdSchema.nullable(),
  backup_executive: z.array(apiIdSchema).nullable(),
  lead_id: apiIdSchema.nullable(),
  customer_id: apiIdSchema.nullable(),
  lead_name: z.string().nullable().optional(),
  customer_name: z.string().nullable().optional(),
  sales_executive_name: z.string().nullable().optional(),
  backup_executive_names: z.array(z.string().nullable()).nullable().optional(),
  mobile_number: z.string().nullable(),
  is_pos_sale: z.boolean().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
  items: z.array(enquiryItemResponseDtoSchema),
});

/** `POST …/enquiry-orders/{id}/submit` — includes draft quotation created by the backend. */
export const enquirySubmitResponseDtoSchema =
  enquiryDetailResponseDtoSchema.extend({
    quotation_id: apiIdSchema,
  });

export const enquiryResponseDtoSchema = z.object({
  id: apiIdSchema,
  enquiry_number: z.string(),
  enquiry_date: z.string(),
  status: z.string(),
  referred_by: z.string().nullable(),
  reason: z.string().nullable(),
  reference_id: apiIdSchema,
  ref_name: z.string(),
  sales_executive: apiIdSchema.nullable(),
  backup_executive: z.array(apiIdSchema).nullable(),
  lead_id: apiIdSchema.nullable(),
  customer_id: apiIdSchema.nullable(),
  lead_name: z.string().nullable().optional(),
  customer_name: z.string().nullable().optional(),
  sales_executive_name: z.string().nullable().optional(),
  backup_executive_names: z.array(z.string().nullable()).nullable().optional(),
  mobile_number: z.string().nullable(),
  is_pos_sale: z.boolean().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const enquiryListItemResponseDtoSchema = z.object({
  id: apiIdSchema,
  enquiry_number: z.string(),
  enquiry_date: z.string(),
  status: z.string(),
  referred_by: z.string().nullable(),
  reason: z.string().nullable(),
  reference_id: apiIdSchema,
  sales_executive: apiIdSchema.nullable(),
  sales_executive_name: z.string().nullable(),
  backup_executive: z.array(apiIdSchema).nullable(),
  backup_executive_names: z.array(z.string().nullable()),
  lead_id: apiIdSchema.nullable(),
  lead_name: z.string().nullable(),
  customer_id: apiIdSchema.nullable(),
  customer_name: z.string().nullable(),
  mobile_number: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const enquiryListResponseDtoSchema = z.object({
  items: z.array(enquiryListItemResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export const enquiryCreateRequestSchema = z.object({
  enquiry_date: z.string(),
  status: z.string().optional(),
  referred_by: z.string().max(200).nullable().optional(),
  reason: z.string().max(2000).nullable().optional(),
  sales_executive: apiIdSchema.nullable().optional(),
  backup_executive: z.array(apiIdSchema).min(1).nullable().optional(),
  lead_id: apiIdSchema.nullable().optional(),
  customer_id: apiIdSchema.nullable().optional(),
  mobile_number: z.string().max(10).nullable().optional(),
  is_pos_sale: z.boolean().nullable().optional(),
});

export const enquiryItemEditRequestSchema = z
  .object({
    id: apiIdSchema,
    matched_item_id: apiIdSchema.nullable().optional(),
    matched_temp_item_id: apiIdSchema.nullable().optional(),
    qty: qtyWire,
    is_deleted: z.boolean().optional(),
  })
  .strict();

const enquiryItemCreateQtySchema = z.union([
  z.string().min(1),
  z.number().positive(),
]);

/** POST `/enquiry-orders/{id}/items` — new manual line on item or mock master. */
export const enquiryItemCreateRequestSchema = z
  .object({
    matched_item_id: apiIdSchema.optional(),
    matched_temp_item_id: apiIdSchema.optional(),
    qty: enquiryItemCreateQtySchema,
  })
  .strict()
  .superRefine((value, ctx) => {
    const hasItem = value.matched_item_id != null;
    const hasTemp = value.matched_temp_item_id != null;
    if (hasItem === hasTemp) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide matched_item_id or matched_temp_item_id.",
      });
    }
  });

export const enquiryUpdateRequestSchema = z
  .object({
    enquiry_date: z.string().nullable().optional(),
    status: z.string().max(64).nullable().optional(),
    referred_by: z.string().max(200).nullable().optional(),
    reason: z.string().max(2000).nullable().optional(),
    sales_executive: apiIdSchema.nullable().optional(),
    backup_executive: z.array(apiIdSchema).min(1).nullable().optional(),
    lead_id: apiIdSchema.nullable().optional(),
    customer_id: apiIdSchema.nullable().optional(),
    mobile_number: z.string().max(10).nullable().optional(),
    is_pos_sale: z.boolean().nullable().optional(),
    items: z.array(enquiryItemEditRequestSchema).optional(),
  })
  .strict();

export const enquiryFinalItemRequestSchema = z
  .object({
    id: apiIdSchema.nullable().optional(),
    matched_item_id: apiIdSchema.nullable().optional(),
    matched_temp_item_id: apiIdSchema.nullable().optional(),
    qty: qtyWire,
  })
  .strict();

export const enquiryItemsRequestSchema = z.object({
  items: z.array(enquiryFinalItemRequestSchema),
});

export const requirementUploadResponseDtoSchema = z.object({
  extraction_id: apiIdSchema,
  status: z.string(),
  timed_out: z.boolean(),
  items: z.array(enquiryItemResponseDtoSchema),
});

export const enquiryLookupResponseDtoSchema = z.object({
  id: apiIdSchema,
  enquiry_number: z.string(),
  quotation_id: apiIdSchema.nullable().optional(),
  quotation_number: z.string().nullable().optional(),
});

export type EnquiryItem = {
  id: string;
  lineNumber: number;
  extractedItemName: string | null;
  extractedSkuCode: string | null;
  extractedQty: string | null;
  matchedItemId: string | null;
  matchedTempItemId: string | null;
  qty: string | null;
  matchingStatus: string;
  isDeleted: boolean;
  brand?: string | null;
  uom?: string | null;
  itemType?: string | null;
  typeOfSupply?: string | null;
};

export type Enquiry = {
  id: string;
  enquiryNumber: string;
  enquiryDate: string;
  status: string;
  referredBy: string | null;
  reason: string | null;
  referenceId: string;
  refName: string | null;
  salesExecutive: string | null;
  salesExecutiveName: string | null;
  backupExecutive: string[] | null;
  backupExecutiveNames: (string | null)[] | null;
  leadId: string | null;
  leadName: string | null;
  customerId: string | null;
  customerName: string | null;
  mobileNumber: string | null;
  isPosSale: boolean | null;
  createdAt: string;
  updatedAt: string;
};

export type EnquiryMediaFile = {
  url: string;
  mediaType: string;
  fileName: string | null;
};

export type EnquiryDetail = Enquiry & {
  items: EnquiryItem[];
  mediaFiles: EnquiryMediaFile[];
};

export type EnquiryCreateRequest = z.infer<typeof enquiryCreateRequestSchema>;
export type EnquiryUpdateRequest = z.infer<typeof enquiryUpdateRequestSchema>;
export type EnquiryItemCreateRequest = z.infer<
  typeof enquiryItemCreateRequestSchema
>;
export type EnquiryItemsRequest = z.infer<typeof enquiryItemsRequestSchema>;

export type RequirementUploadResult = {
  extractionId: string;
  status: string;
  timedOut: boolean;
  items: EnquiryItem[];
};

export type EnquiryLookup = {
  id: string;
  enquiryNumber: string;
  quotationId: string | null;
  quotationNumber: string | null;
};

export const listEnquiriesQuerySchema = z.object({
  status: z.string().optional(),
  q: z.string().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListEnquiriesQuery = z.infer<typeof listEnquiriesQuerySchema>;

function normalizeNullableQty(
  value: string | number | null | undefined
): string | null {
  if (value == null) return null;
  const trimmed = String(value).trim();
  return trimmed === "" ? null : trimmed;
}

function normalizeItem(dto: z.infer<typeof enquiryItemResponseDtoSchema>): EnquiryItem {
  return {
    id: dto.id,
    lineNumber: dto.line_number,
    extractedItemName: dto.extracted_item_name,
    extractedSkuCode: dto.extracted_sku_code,
    extractedQty: normalizeNullableQty(dto.extracted_qty),
    matchedItemId: dto.matched_item_id,
    matchedTempItemId: dto.matched_temp_item_id,
    qty: normalizeNullableQty(dto.qty),
    matchingStatus: dto.matching_status,
    isDeleted: dto.is_deleted,
  };
}

function normalizeGetItem(
  dto: z.infer<typeof enquiryGetItemResponseDtoSchema>
): EnquiryItem {
  return {
    ...normalizeItem(dto),
    brand: dto.brand,
    uom: dto.uom,
    itemType: dto.item_type,
    typeOfSupply: dto.type_of_supply,
  };
}

export function normalizeEnquiryGetItem(
  dto: z.infer<typeof enquiryGetItemResponseDtoSchema>
): EnquiryItem {
  return normalizeGetItem(dto);
}

function normalizeEnquiryHeaderBase(
  dto: z.infer<typeof enquiryResponseDtoSchema>
): Enquiry {
  return {
    id: dto.id,
    enquiryNumber: dto.enquiry_number,
    enquiryDate: dto.enquiry_date,
    status: dto.status,
    referredBy: dto.referred_by,
    reason: dto.reason,
    referenceId: dto.reference_id,
    refName: dto.ref_name,
    salesExecutive: dto.sales_executive,
    salesExecutiveName: dto.sales_executive_name ?? null,
    backupExecutive: dto.backup_executive,
    backupExecutiveNames: dto.backup_executive_names ?? null,
    leadId: dto.lead_id,
    leadName: dto.lead_name ?? null,
    customerId: dto.customer_id,
    customerName: dto.customer_name ?? null,
    mobileNumber: dto.mobile_number,
    isPosSale: dto.is_pos_sale ?? null,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export function normalizeEnquiry(
  dto: z.infer<typeof enquiryResponseDtoSchema>
): Enquiry {
  return normalizeEnquiryHeaderBase(dto);
}

export function normalizeEnquiryListItem(
  dto: z.infer<typeof enquiryListItemResponseDtoSchema>
): Enquiry {
  return {
    id: dto.id,
    enquiryNumber: dto.enquiry_number,
    enquiryDate: dto.enquiry_date,
    status: dto.status,
    referredBy: dto.referred_by,
    reason: dto.reason,
    referenceId: dto.reference_id,
    refName: null,
    salesExecutive: dto.sales_executive,
    salesExecutiveName: dto.sales_executive_name,
    backupExecutive: dto.backup_executive,
    backupExecutiveNames: dto.backup_executive_names,
    leadId: dto.lead_id,
    leadName: dto.lead_name,
    customerId: dto.customer_id,
    customerName: dto.customer_name,
    mobileNumber: dto.mobile_number,
    isPosSale: null,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

function normalizeMediaFile(
  dto: z.infer<typeof enquiryMediaFileDtoSchema>
): EnquiryMediaFile {
  return {
    url: dto.url,
    mediaType: dto.type,
    fileName: dto.filename,
  };
}

export function normalizeEnquiryDetail(
  dto: z.infer<typeof enquiryDetailResponseDtoSchema>
): EnquiryDetail {
  return {
    ...normalizeEnquiryHeaderBase(dto),
    items: dto.items.map(normalizeItem),
    mediaFiles: [],
  };
}

export function normalizeEnquiryGet(
  dto: z.infer<typeof enquiryGetResponseDtoSchema>
): EnquiryDetail {
  return {
    ...normalizeEnquiryHeaderBase(dto),
    items: dto.items.map(normalizeGetItem),
    mediaFiles: dto.media_files.map(normalizeMediaFile),
  };
}

export function normalizeRequirementUpload(
  dto: z.infer<typeof requirementUploadResponseDtoSchema>
): RequirementUploadResult {
  return {
    extractionId: dto.extraction_id,
    status: dto.status,
    timedOut: dto.timed_out,
    items: dto.items.map(normalizeItem),
  };
}

export function normalizeEnquiryLookup(
  dto: z.infer<typeof enquiryLookupResponseDtoSchema>
): EnquiryLookup {
  return {
    id: dto.id,
    enquiryNumber: dto.enquiry_number,
    quotationId: dto.quotation_id ?? null,
    quotationNumber: dto.quotation_number ?? null,
  };
}