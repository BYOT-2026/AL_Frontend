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

export const facilityKindSchema = z.enum(["store", "warehouse"]);

export type FacilityKind = z.infer<typeof facilityKindSchema>;

export const facilityResponseDtoSchema = z.object({
  id: apiIdSchema,
  company_id: apiIdSchema,
  name: z.string(),
  kind: facilityKindSchema,
  address: z.string().nullable(),
  phone: z.string().nullable(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type FacilityResponseDto = z.infer<typeof facilityResponseDtoSchema>;

export type Facility = {
  id: string;
  companyId: string;
  name: string;
  kind: FacilityKind;
  address: string | null;
  phone: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export function normalizeFacility(dto: FacilityResponseDto): Facility {
  return {
    id: dto.id,
    companyId: dto.company_id,
    name: dto.name,
    kind: dto.kind,
    address: dto.address,
    phone: dto.phone,
    status: dto.status,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}

export const facilityListResponseDtoSchema = z.object({
  items: z.array(facilityResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export const listFacilitiesQuerySchema = z.object({
  kind: facilityKindSchema.optional(),
  q: z.string().trim().optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});

export type ListFacilitiesQuery = z.infer<typeof listFacilitiesQuerySchema>;

export const facilityCreateRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  kind: facilityKindSchema,
  address: optionalText(500),
  phone: optionalText(32),
});

export type FacilityCreateRequest = z.infer<typeof facilityCreateRequestSchema>;

export const facilityUpdateRequestSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    kind: facilityKindSchema.optional(),
    address: optionalText(500),
    phone: optionalText(32),
  })
  .strict();

export type FacilityUpdateRequest = z.infer<typeof facilityUpdateRequestSchema>;