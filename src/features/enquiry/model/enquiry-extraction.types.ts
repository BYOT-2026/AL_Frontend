import { z } from "zod";

const extractionIdSchema = z.string().min(1);

export const enquiryExtractionItemDtoSchema = z.object({
  id: extractionIdSchema,
  status: z.string(),
  failure_reason: z.string().nullable().optional(),
  error_message: z.string().nullable().optional(),
  error: z.string().nullable().optional(),
  file_name: z.string().nullable().optional(),
  filename: z.string().nullable().optional(),
  created_at: z.string().nullable().optional(),
  updated_at: z.string().nullable().optional(),
});

export const enquiryExtractionsResponseDtoSchema = z.union([
  z.array(enquiryExtractionItemDtoSchema),
  z.object({
    items: z.array(enquiryExtractionItemDtoSchema),
  }),
]);

export const retryEnquiryExtractionResponseDtoSchema = z.object({
  id: extractionIdSchema.optional(),
  status: z.string(),
});

export type EnquiryExtraction = {
  id: string;
  status: string;
  failureReason: string | null;
  fileName: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export function isEnquiryExtractionPending(status: string): boolean {
  const normalized = status.trim().toLowerCase();
  return normalized !== "completed" && normalized !== "failed";
}

export function isEnquiryExtractionFailed(status: string): boolean {
  return status.trim().toLowerCase() === "failed";
}

export function normalizeEnquiryExtraction(
  dto: z.infer<typeof enquiryExtractionItemDtoSchema>
): EnquiryExtraction {
  return {
    id: dto.id,
    status: dto.status.trim().toLowerCase(),
    failureReason:
      dto.failure_reason?.trim() ||
      dto.error_message?.trim() ||
      dto.error?.trim() ||
      null,
    fileName: dto.file_name?.trim() || dto.filename?.trim() || null,
    createdAt: dto.created_at ?? null,
    updatedAt: dto.updated_at ?? null,
  };
}

export function normalizeEnquiryExtractionsResponse(
  dto: z.infer<typeof enquiryExtractionsResponseDtoSchema>
): EnquiryExtraction[] {
  const rows = Array.isArray(dto) ? dto : dto.items;
  return rows.map(normalizeEnquiryExtraction);
}
