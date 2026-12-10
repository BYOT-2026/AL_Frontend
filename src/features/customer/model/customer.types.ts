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

export const customerResponseDtoSchema = z.object({
  id: apiIdSchema,
  company_id: apiIdSchema,
  lead_id: apiIdSchema.nullable(),
  name: z.string(),
  phone: z.string(),
  email: z.string().nullable(),
  address: z.string(),
  gstin: z.string().nullable(),
  billing_address: z.string().nullable(),
  delivery_address: z.string().nullable(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type CustomerResponseDto = z.infer<typeof customerResponseDtoSchema>;

export type Customer = {
  id: string;
  companyId: string;
  leadId: string | null;
  name: string;
  phone: string;
  email: string | null;
  address: string;
  gstin: string | null;
  billingAddress: string | null;
  deliveryAddress: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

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
    billingAddress: dto.billing_address,
    deliveryAddress: dto.delivery_address,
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
  name: z.string().trim().min(1).max(200),
  phone: z.string().trim().length(10),
  email: optionalText(200),
  address: z.string().trim().min(1).max(500),
  gstin: optionalText(15),
  billing_address: optionalText(500),
  delivery_address: optionalText(500),
});

export type CustomerCreateRequest = z.infer<typeof customerCreateRequestSchema>;

export const customerStatusSchema = z.enum(["active", "inactive"]);

export const customerUpdateRequestSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  phone: z.string().trim().length(10).optional(),
  email: optionalText(200),
  address: z.string().trim().min(1).max(500).optional(),
  gstin: optionalText(15),
  billing_address: optionalText(500),
  delivery_address: optionalText(500),
  status: customerStatusSchema.optional(),
});

export type CustomerUpdateRequest = z.infer<typeof customerUpdateRequestSchema>;