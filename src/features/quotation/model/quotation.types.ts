import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const stockBalanceResponseDtoSchema = z.object({
  facility_id: apiIdSchema,
  facility_name: z.string(),
  on_hand: z.string(),
});

export const splitResponseDtoSchema = z.object({
  id: apiIdSchema,
  split_key: z.string(),
  split_value: z.string(),
});

export const quotationItemResponseDtoSchema = z.object({
  id: apiIdSchema,
  line_number: z.number().int(),
  item_id: apiIdSchema.nullable(),
  temp_item_id: apiIdSchema.nullable(),
  sku_code: z.string().nullable(),
  item_name: z.string().nullable(),
  brand: z.string().nullable(),
  uom: z.string().nullable(),
  item_type: z.string().nullable(),
  type_of_supply: z.string().nullable(),
  qty: z.string(),
  unit_price: z.string().nullable(),
  line_total: z.string().nullable(),
  converted_qty: z.string().nullable(),
  remarks: z.string().nullable(),
  no_of_sub_items: z.number().int(),
  stock: z.array(stockBalanceResponseDtoSchema),
});

export const quotationDetailResponseDtoSchema = z.object({
  id: apiIdSchema,
  quotation_number: z.string(),
  status: z.string(),
  reference_id: apiIdSchema,
  enquiry_id: apiIdSchema.nullable(),
  ref_name: z.string(),
  sales_executive: apiIdSchema.nullable(),
  backup_executive: z.array(apiIdSchema).nullable(),
  lead_id: apiIdSchema.nullable(),
  customer_id: apiIdSchema.nullable(),
  lead_name: z.string().nullable().optional(),
  customer_name: z.string().nullable().optional(),
  mobile_number: z.string().nullable(),
  referred_by: z.string().nullable(),
  terms_and_conditions: z.string().nullable(),
  reason: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  items: z.array(quotationItemResponseDtoSchema),
});

export const quotationListItemResponseDtoSchema = z.object({
  id: apiIdSchema,
  quotation_number: z.string(),
  status: z.string(),
  reference_id: apiIdSchema,
  enquiry_id: apiIdSchema.nullable(),
  sales_executive: apiIdSchema.nullable(),
  sales_executive_name: z.string().nullable(),
  backup_executive: z.array(apiIdSchema).nullable(),
  backup_executive_names: z.array(z.string().nullable()),
  lead_id: apiIdSchema.nullable(),
  lead_name: z.string().nullable(),
  customer_id: apiIdSchema.nullable(),
  customer_name: z.string().nullable(),
  mobile_number: z.string().nullable(),
  reason: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const quotationListResponseDtoSchema = z.object({
  items: z.array(quotationListItemResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export type StockBalance = z.infer<typeof stockBalanceResponseDtoSchema>;
export type QuotationSplit = z.infer<typeof splitResponseDtoSchema>;
export type QuotationItem = z.infer<typeof quotationItemResponseDtoSchema>;
export type QuotationDetail = z.infer<typeof quotationDetailResponseDtoSchema>;
export type QuotationListItem = z.infer<
  typeof quotationListItemResponseDtoSchema
>;

export type QuotationDetailModel = {
  id: string;
  quotationNumber: string;
  status: string;
  referenceId: string;
  enquiryId: string | null;
  refName: string;
  salesExecutiveId: string | null;
  backupExecutiveIds: string[] | null;
  leadId: string | null;
  customerId: string | null;
  leadName: string | null;
  customerName: string | null;
  mobileNumber: string | null;
  referredBy: string | null;
  termsAndConditions: string | null;
  reason: string | null;
  createdAt: string;
  updatedAt: string;
  items: QuotationItemModel[];
};

export type QuotationItemModel = {
  id: string;
  lineNumber: number;
  itemId: string | null;
  tempItemId: string | null;
  skuCode: string | null;
  itemName: string | null;
  brand: string | null;
  uom: string | null;
  itemType: string | null;
  typeOfSupply: string | null;
  qty: string;
  unitPrice: string | null;
  lineTotal: string | null;
  convertedQty: string | null;
  remarks: string | null;
  noOfSubItems: number;
  stock: StockBalance[];
};

export type QuotationListItemModel = {
  id: string;
  quotationNumber: string;
  status: string;
  referenceId: string;
  enquiryId: string | null;
  backupExecutiveIds: string[] | null;
  backupExecutiveNames: (string | null)[];
  salesExecutiveName: string | null;
  customerName: string | null;
  leadName: string | null;
  mobileNumber: string | null;
  reason: string | null;
  createdAt: string;
  updatedAt: string;
};

function normalizeItem(
  dto: QuotationItem
): QuotationItemModel {
  return {
    id: dto.id,
    lineNumber: dto.line_number,
    itemId: dto.item_id,
    tempItemId: dto.temp_item_id,
    skuCode: dto.sku_code,
    itemName: dto.item_name,
    brand: dto.brand,
    uom: dto.uom,
    itemType: dto.item_type,
    typeOfSupply: dto.type_of_supply,
    qty: dto.qty,
    unitPrice: dto.unit_price,
    lineTotal: dto.line_total,
    convertedQty: dto.converted_qty,
    remarks: dto.remarks,
    noOfSubItems: dto.no_of_sub_items,
    stock: dto.stock,
  };
}

export function normalizeQuotationDetail(
  dto: QuotationDetail
): QuotationDetailModel {
  return {
    id: dto.id,
    quotationNumber: dto.quotation_number,
    status: dto.status,
    referenceId: dto.reference_id,
    enquiryId: dto.enquiry_id,
    refName: dto.ref_name,
    salesExecutiveId: dto.sales_executive,
    backupExecutiveIds: dto.backup_executive,
    leadId: dto.lead_id,
    customerId: dto.customer_id,
    leadName: dto.lead_name ?? null,
    customerName: dto.customer_name ?? null,
    mobileNumber: dto.mobile_number,
    referredBy: dto.referred_by,
    termsAndConditions: dto.terms_and_conditions,
    reason: dto.reason,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
    items: dto.items.map(normalizeItem),
  };
}

export function normalizeQuotationListItem(
  dto: QuotationListItem
): QuotationListItemModel {
  return {
    id: dto.id,
    quotationNumber: dto.quotation_number,
    status: dto.status,
    referenceId: dto.reference_id,
    enquiryId: dto.enquiry_id,
    backupExecutiveIds: dto.backup_executive,
    backupExecutiveNames: dto.backup_executive_names,
    salesExecutiveName: dto.sales_executive_name,
    customerName: dto.customer_name,
    leadName: dto.lead_name,
    mobileNumber: dto.mobile_number,
    reason: dto.reason,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export const splitListResponseDtoSchema = z.object({
  items: z.array(splitResponseDtoSchema),
});

export const serviceItemResponseDtoSchema = z.object({
  id: apiIdSchema,
  item_id: apiIdSchema.nullable(),
  temp_item_id: apiIdSchema.nullable(),
  item_name: z.string().nullable(),
  brand: z.string().nullable(),
  uom: z.string().nullable(),
  qty: z.string(),
});

export const serviceItemListResponseDtoSchema = z.object({
  items: z.array(serviceItemResponseDtoSchema),
});

export type QuotationServiceItem = z.infer<typeof serviceItemResponseDtoSchema>;