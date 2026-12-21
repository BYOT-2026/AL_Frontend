import { z } from "zod";

import { apiIdSchema } from "@/lib/api/id";

export const referenceQuickLinkStageDtoSchema = z.object({
  stage: z.string(),
  document_id: apiIdSchema,
  document_number: z.string(),
});

export const referenceQuickLinksResponseDtoSchema = z.object({
  previous: referenceQuickLinkStageDtoSchema.nullable().optional(),
  next: referenceQuickLinkStageDtoSchema.nullable().optional(),
});

export type ReferenceQuickLinkStageDto = z.infer<
  typeof referenceQuickLinkStageDtoSchema
>;
export type ReferenceQuickLinksResponseDto = z.infer<
  typeof referenceQuickLinksResponseDtoSchema
>;

export type ReferenceQuickLinkStage = {
  stage: string;
  documentId: string;
  documentNumber: string;
};

export type ReferenceQuickLinksModel = {
  previous: ReferenceQuickLinkStage | null;
  next: ReferenceQuickLinkStage | null;
};