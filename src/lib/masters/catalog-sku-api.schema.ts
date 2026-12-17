import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";
import { formatCatalogMoneyForDisplay } from "@/lib/masters/format-catalog-money";

export const catalogItemTypeSchema = z.enum(["accessory", "product"]);
export const catalogSupplyTypeSchema = z.enum(["goods", "services"]);
export const catalogGstApplicabilitySchema = z.enum([
  "applicable",
  "not applicable",
]);
export const catalogTaxabilityTypeSchema = z.enum([
  "taxable",
  "non-taxable",
  "exempt",
]);

export type CatalogTaxabilityType = z.infer<typeof catalogTaxabilityTypeSchema>;

export const catalogTaxabilityTypeLabels: Record<CatalogTaxabilityType, string> =
  {
    taxable: "Taxable",
    "non-taxable": "Non-taxable",
    exempt: "Exempt",
  };

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((value) => {
      if (value == null || value === "") return null;
      return value;
    });

export const optionalMoneyWire = z
  .union([z.string(), z.number()])
  .nullable()
  .optional()
  .transform((value) => {
    if (value == null || value === "") return null;
    return typeof value === "number" ? String(value) : value.trim();
  });

/**
 * Shared list/detail SKU row — matches `ItemResponse` and `TempItemResponse` core fields.
 */
export const catalogSkuResponseDtoSchema = z.object({
  id: apiIdSchema,
  company_id: apiIdSchema,
  sku_code: z.string().nullable(),
  sku_name: z.string(),
  description: z.string().nullable().optional(),
  image_url: z.string().nullable().optional(),
  category: z.string().nullable(),
  brand: z.string().nullable(),
  uom: z.string().nullable(),
  hsn: z.string().nullable(),
  gst_rate: z.string().nullable(),
  item_type: z.string().nullable(),
  dlp: z.string().nullable(),
  status: z.string().nullable(),
  gst_applicability: z.string().nullable(),
  taxability_type: z.string().nullable(),
  type_of_supply: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type CatalogSkuResponseDto = z.infer<typeof catalogSkuResponseDtoSchema>;

export const catalogSkuListResponseDtoSchema = z.object({
  items: z.array(catalogSkuResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

/** `TempItemCreateRequest` and the catalog portion of `ItemCreateRequest`. */
export const catalogSkuCreateRequestSchema = z.object({
  description: optionalText(4000),
  image_url: optionalText(2083),
  sku_code: optionalText(50),
  sku_name: z.string().trim().min(1).max(200),
  brand: optionalText(100),
  uom: optionalText(20),
  hsn: optionalText(20),
  gst_rate: optionalMoneyWire,
  item_type: catalogItemTypeSchema.nullable().optional(),
  dlp: optionalMoneyWire,
  gst_applicability: optionalText(50),
  taxability_type: optionalText(50),
  type_of_supply: catalogSupplyTypeSchema.nullable().optional(),
});

export type CatalogSkuCreateRequest = z.infer<typeof catalogSkuCreateRequestSchema>;

export const catalogSkuUpdateRequestSchema = catalogSkuCreateRequestSchema.partial();

export type CatalogSkuUpdateRequest = z.infer<typeof catalogSkuUpdateRequestSchema>;

export type CatalogSkuNormalized = {
  id: string;
  companyId: string;
  skuCode: string | null;
  skuName: string;
  description: string | null;
  imageUrl: string | null;
  category: string | null;
  brand: string | null;
  uom: string | null;
  hsn: string | null;
  gstRate: string | null;
  itemType: string | null;
  dlp: string | null;
  status: string | null;
  gstApplicability: string | null;
  taxabilityType: string | null;
  typeOfSupply: string | null;
  createdAt: string;
  updatedAt: string;
};

export function normalizeCatalogSku(dto: CatalogSkuResponseDto): CatalogSkuNormalized {
  return {
    id: dto.id,
    companyId: dto.company_id,
    skuCode: dto.sku_code,
    skuName: dto.sku_name,
    description: dto.description ?? null,
    imageUrl: dto.image_url ?? null,
    category: dto.category,
    brand: dto.brand,
    uom: dto.uom,
    hsn: dto.hsn,
    gstRate:
      dto.gst_rate == null
        ? null
        : formatCatalogMoneyForDisplay(dto.gst_rate) || null,
    itemType: dto.item_type,
    dlp:
      dto.dlp == null ? null : formatCatalogMoneyForDisplay(dto.dlp) || null,
    status: dto.status,
    gstApplicability: dto.gst_applicability,
    taxabilityType: dto.taxability_type,
    typeOfSupply: dto.type_of_supply,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}