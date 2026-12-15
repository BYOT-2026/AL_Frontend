import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";
import {
  masterActiveDisabledStatusSchema,
  parseMasterActiveDisabledStatus,
} from "@/lib/masters/master-record-status";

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

export const supplierGstTypeSchema = z.enum(["regular", "unregistered"]);

export const supplierResponseDtoSchema = z.object({
  id: apiIdSchema,
  company_id: apiIdSchema,
  name: z.string(),
  phone: z.string(),
  email: z.string().nullable(),
  address: z.string().nullable(),
  gstin: z.string().nullable(),
  state: z.string().nullable(),
  pincode: z.string().nullable(),
  country: z.string().nullable(),
  gst_type: supplierGstTypeSchema.nullable().or(z.string().nullable()),
  pan: z.string().nullable(),
  /** Present on GET/PATCH when backend parity is live; list may omit during rollout. */
  status: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type SupplierResponseDto = z.infer<typeof supplierResponseDtoSchema>;

export type Supplier = {
  id: string;
  companyId: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  gstin: string | null;
  state: string | null;
  pincode: string | null;
  country: string | null;
  gstType: string | null;
  pan: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export function normalizeSupplier(dto: SupplierResponseDto): Supplier {
  return {
    id: dto.id,
    companyId: dto.company_id,
    name: dto.name,
    phone: dto.phone,
    email: dto.email,
    address: dto.address,
    gstin: dto.gstin,
    state: dto.state,
    pincode: dto.pincode,
    country: dto.country,
    gstType: dto.gst_type,
    pan: dto.pan,
    status: parseMasterActiveDisabledStatus(dto.status),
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
  status: z.string().trim().optional(),
  q: z.string().trim().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListSuppliersQuery = z.infer<typeof listSuppliersQuerySchema>;

export const supplierCreateRequestSchema = z.object({
  name: z.string().trim().min(1).max(200),
  phone: z.string().trim().length(10),
  email: optionalText(200),
  address: optionalText(500),
  gstin: optionalText(15),
  state: optionalText(100),
  pincode: optionalText(20),
  country: optionalText(100),
  gst_type: supplierGstTypeSchema.nullable().optional(),
  pan: optionalText(10),
});

export type SupplierCreateRequest = z.infer<typeof supplierCreateRequestSchema>;

export const supplierStatusSchema = masterActiveDisabledStatusSchema;

export const supplierUpdateRequestSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  phone: z.string().trim().length(10).optional(),
  email: optionalText(200),
  address: optionalText(500),
  gstin: optionalText(15),
  state: optionalText(100),
  pincode: optionalText(20),
  country: optionalText(100),
  gst_type: supplierGstTypeSchema.nullable().optional(),
  pan: optionalText(10),
  status: supplierStatusSchema.optional(),
});

export type SupplierUpdateRequest = z.infer<typeof supplierUpdateRequestSchema>;