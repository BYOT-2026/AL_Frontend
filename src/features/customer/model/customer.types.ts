import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";
import { masterActiveDisabledStatusSchema } from "@/lib/masters/master-record-status";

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

export const customerGstTypeSchema = z.enum(["regular", "unregistered"]);

export const customerResponseDtoSchema = z.object({
  id: apiIdSchema,
  company_id: apiIdSchema,
  lead_id: apiIdSchema.nullable(),
  name: z.string(),
  phone: z.string(),
  email: z.string().nullable(),
  address: z.string().nullable(),
  gstin: z.string().nullable(),
  state: z.string().nullable(),
  pincode: z.string().nullable(),
  country: z.string().nullable(),
  gst_type: customerGstTypeSchema.nullable().or(z.string().nullable()),
  pan: z.string().nullable(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type CustomerResponseDto = z.infer<typeof customerResponseDtoSchema>;

export type CustomerGstType = z.infer<typeof customerGstTypeSchema>;

export type Customer = {
  id: string;
  companyId: string;
  leadId: string | null;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  gstin: string | null;
  state: string | null;
  pincode: string | null;
  country: string | null;
  gstType: CustomerGstType | string | null;
  pan: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

function normalizeGstType(
  value: CustomerResponseDto["gst_type"]
): Customer["gstType"] {
  if (value == null) return null;
  const parsed = customerGstTypeSchema.safeParse(value);
  return parsed.success ? parsed.data : value;
}

export function normalizeCustomer(dto: CustomerResponseDto): Customer {
  return {
    id: dto.id,
    companyId: dto.company_id,
    leadId: dto.lead_id,
    name: dto.name,
    phone: dto.phone,
    email: dto.email,
    address: dto.address,
    gstin: dto.gstin,
    state: dto.state,
    pincode: dto.pincode,
    country: dto.country,
    gstType: normalizeGstType(dto.gst_type),
    pan: dto.pan,
    status: dto.status,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export const customerListResponseDtoSchema = z.object({
  items: z.array(customerResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export const listCustomersQuerySchema = z.object({
  status: z.string().trim().optional(),
  q: z.string().trim().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>;

export const customerCreateRequestSchema = z.object({
  lead_id: apiIdSchema.nullable().optional(),
  name: z.string().trim().min(1).max(200),
  phone: z.string().trim().length(10),
  email: optionalText(200),
  address: optionalText(500),
  gstin: optionalText(15),
  state: optionalText(100),
  pincode: optionalText(20),
  country: optionalText(100),
  gst_type: customerGstTypeSchema.nullable().optional(),
  pan: optionalText(10),
});

export type CustomerCreateRequest = z.infer<typeof customerCreateRequestSchema>;

export const customerStatusSchema = masterActiveDisabledStatusSchema;

export const customerUpdateRequestSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  phone: z.string().trim().length(10).optional(),
  email: optionalText(200),
  address: optionalText(500),
  gstin: optionalText(15),
  state: optionalText(100),
  pincode: optionalText(20),
  country: optionalText(100),
  gst_type: customerGstTypeSchema.nullable().optional(),
  pan: optionalText(10),
  status: customerStatusSchema.optional(),
});

export type CustomerUpdateRequest = z.infer<typeof customerUpdateRequestSchema>;