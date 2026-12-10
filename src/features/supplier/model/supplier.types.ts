import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";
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

export const supplierResponseDtoSchema = z.object({
  id: apiIdSchema,
  company_id: apiIdSchema,
  name: z.string(),
  gstin: z.string().nullable(),
  address: z.string().nullable(),
  contact: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type SupplierResponseDto = z.infer<typeof supplierResponseDtoSchema>;

export type Supplier = {
  id: string;
  companyId: string;
  name: string;
  gstin: string | null;
  address: string | null;
  contact: string | null;
  createdAt: string;
  updatedAt: string;
};

export function normalizeSupplier(dto: SupplierResponseDto): Supplier {
  return {
    id: dto.id,
    companyId: dto.company_id,
    name: dto.name,
    gstin: dto.gstin,
    address: dto.address,
    contact: dto.contact,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export const supplierListResponseDtoSchema = z.object({
  items: z.array(supplierResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export const listSuppliersQuerySchema = z.object({
  q: z.string().trim().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListSuppliersQuery = z.infer<typeof listSuppliersQuerySchema>;

export const supplierCreateRequestSchema = z.object({
  name: z.string().trim().min(1).max(200),
  gstin: optionalText(15),
  address: optionalText(500),
  contact: optionalText(200),
});

export type SupplierCreateRequest = z.infer<typeof supplierCreateRequestSchema>;

export const supplierUpdateRequestSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  gstin: optionalText(15),
  address: optionalText(500),
  contact: optionalText(200),
});

export type SupplierUpdateRequest = z.infer<typeof supplierUpdateRequestSchema>;