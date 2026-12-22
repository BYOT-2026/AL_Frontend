import { z } from "zod";
import type { components } from "@/lib/api-types";
import { apiIdSchema } from "@/lib/api/id";

export const referenceQuickLinksResponseDtoSchema = z.object({
  reference_id: apiIdSchema,
  items: z.array(
    z.object({
      document_type: z.string(),
      id: apiIdSchema,
      number: z.string(),
      status: z.string(),
    })
  ),
}) satisfies z.ZodType<components["schemas"]["QuickLinksResponse"]>;

export type ReferenceQuickLinksResponseDto =
  components["schemas"]["QuickLinksResponse"];
export type ReferenceQuickLinkStage = {
  stage: string;
  documentId: string;
  documentNumber: string;
};
export type ReferenceQuickLinksModel = {
  previous: ReferenceQuickLinkStage | null;
  next: ReferenceQuickLinkStage | null;
  items?: ReferenceQuickLinkStage[];
};
