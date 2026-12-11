import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";
import { leadAndMockStatusSchema } from "@/lib/masters/master-record-status";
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

export const leadGstTypeSchema = z.enum(["regular", "unregistered"]);

export const leadResponseDtoSchema = z.object({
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
  gst_type: leadGstTypeSchema.nullable().or(z.string().nullable()),
  pan: z.string().nullable(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type LeadResponseDto = z.infer<typeof leadResponseDtoSchema>;

export type Lead = {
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

export function normalizeLead(dto: LeadResponseDto): Lead {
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
    status: dto.status,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export const leadListResponseDtoSchema = z.object({
  items: z.array(leadResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export const listLeadsQuerySchema = z.object({
  converted: z.boolean().optional(),
  q: z.string().trim().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListLeadsQuery = z.infer<typeof listLeadsQuerySchema>;

export const leadCreateRequestSchema = z.object({
  name: z.string().trim().min(1).max(200),
  phone: z.string().trim().length(10),
  email: optionalText(200),
  address: optionalText(500),
  gstin: optionalText(15),
  state: optionalText(100),
  pincode: optionalText(20),
  country: optionalText(100),
  gst_type: leadGstTypeSchema.nullable().optional(),
  pan: optionalText(10),
});

export type LeadCreateRequest = z.infer<typeof leadCreateRequestSchema>;

/** OpenAPI `LeadUpdateRequest` (includes `status` for lead → customer conversion). */
export const leadUpdateRequestSchema = leadCreateRequestSchema.partial().extend({
  status: leadAndMockStatusSchema.nullable().optional(),
});

export type LeadUpdateRequest = z.infer<typeof leadUpdateRequestSchema>;