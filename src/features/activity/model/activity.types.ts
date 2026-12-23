import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const activityDocumentTypeSchema = z.enum([
  "enquiry",
  "quotation",
  "sales_order",
  "final_order",
]);

export type ActivityDocumentType = z.infer<typeof activityDocumentTypeSchema>;

export const activityResponseDtoSchema = z
  .object({
    id: apiIdSchema,
    via: z.string(),
    date: z.string(),
    time: z.string(),
    remarks: z.string().nullable(),
    type: z.string(),
    status: z.string(),
    document_number: z.string().nullable(),
    document_type: activityDocumentTypeSchema.nullable().optional(),
    document_id: apiIdSchema.nullable().optional(),
    reference_id: apiIdSchema,
    reason: z.string().nullable(),
    created_at: z.string(),
    updated_at: z.string(),
  })
  .passthrough();

export const activityListResponseDtoSchema = z.object({
  items: z.array(activityResponseDtoSchema),
  limit: z.number(),
  offset: z.number(),
  total: z.number(),
});

export const activityCreateRequestSchema = z.object({
  via: z.string().trim().min(1).max(200),
  date: z.string().min(1),
  time: z.string().min(1),
  remarks: z.string().max(2000).nullable().optional(),
  type: z.string().trim().min(1).max(100),
  status: z.string().trim().min(1).max(50),
  document_number: z.string().max(100).nullable().optional(),
  reference_id: apiIdSchema,
  reason: z.string().max(2000).nullable().optional(),
});

export type ActivityCreateRequest = z.infer<typeof activityCreateRequestSchema>;

export const activityUpdateRequestSchema = z
  .object({
    via: z.string().trim().min(1).max(200).nullable().optional(),
    date: z.string().nullable().optional(),
    time: z.string().nullable().optional(),
    remarks: z.string().max(2000).nullable().optional(),
    type: z.string().trim().min(1).max(100).nullable().optional(),
    status: z.string().trim().min(1).max(50).nullable().optional(),
    document_number: z.string().max(100).nullable().optional(),
    reason: z.string().max(2000).nullable().optional(),
  })
  .strict();

export type ActivityUpdateRequest = z.infer<typeof activityUpdateRequestSchema>;

export type Activity = {
  id: string;
  via: string;
  date: string;
  time: string;
  remarks: string | null;
  type: string;
  status: string;
  documentNumber: string | null;
  documentType?: ActivityDocumentType | null;
  documentId?: string | null;
  referenceId: string;
  reason: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ActivityListResult = {
  items: Activity[];
  limit: number;
  offset: number;
  total: number;
};

export function normalizeActivity(
  dto: z.infer<typeof activityResponseDtoSchema>
): Activity {
  return {
    id: dto.id,
    via: dto.via,
    date: dto.date,
    time: dto.time,
    remarks: dto.remarks,
    type: dto.type,
    status: dto.status,
    documentNumber: dto.document_number,
    documentType: dto.document_type ?? null,
    documentId: dto.document_id ?? null,
    referenceId: dto.reference_id,
    reason: dto.reason,
    createdAt: dto.created_at,
    updatedAt: dto.updated_at,
  };
}
