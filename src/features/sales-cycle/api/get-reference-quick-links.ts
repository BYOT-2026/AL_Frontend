import { getEnquiryByReferenceId } from "@/features/enquiry/api/get-enquiry-by-reference";
import { REFERENCE_API } from "@/features/sales-cycle/api/reference-endpoints";
import {
  documentQuickLinksFromReferenceQuickLinks,
  normalizeReferenceQuickLinks,
} from "@/features/sales-cycle/model/reference-quick-links.mapper";
import type { ReferenceQuickLinksModel } from "@/features/sales-cycle/model/reference-quick-links.types";
import { referenceQuickLinksResponseDtoSchema } from "@/features/sales-cycle/model/reference-quick-links.types";
import type { DocumentQuickLink } from "@/components/shared/document-quick-links-rail";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError, isApiError } from "@/lib/api/errors";

export type ReferenceQuickLinksContext = {
  currentStage: "enquiry" | "quotation" | "sales_order" | "final_order";
  salesOrderId?: string | null;
  finalOrderId?: string | null;
  enquiryId?: string | null;
  quotationId?: string | null;
  enquiryNumber?: string | null;
  quotationNumber?: string | null;
};

async function getReferenceQuickLinksFromApi(
  referenceId: string,
  currentId: string | null | undefined
): Promise<ReferenceQuickLinksModel | null> {
  const api = createAppApiClient();
  try {
    const { data } = await api.get<unknown>(
      REFERENCE_API.quickLinks(referenceId)
    );
    const parsed = referenceQuickLinksResponseDtoSchema.safeParse(data);
    if (!parsed.success) {
      throw createApiError({
        category: "unexpected",
        message: "Quick links response was unexpected",
        retryable: false,
        cause: { data, issues: parsed.error.issues },
      });
    }
    return normalizeReferenceQuickLinks(parsed.data, currentId);
  } catch (error) {
    if (isApiError(error) && error.category === "not_found") {
      return null;
    }
    throw error;
  }
}

async function getReferenceQuickLinksFallback(
  referenceId: string,
  context: ReferenceQuickLinksContext
): Promise<ReferenceQuickLinksModel> {
  const lookup = await getEnquiryByReferenceId(referenceId).catch(() => null);

  const enquiryId = context.enquiryId?.trim() || lookup?.id || null;
  const enquiryNumber =
    context.enquiryNumber?.trim() || lookup?.enquiryNumber || "";
  const quotationId =
    context.quotationId?.trim() || lookup?.quotationId?.trim() || null;
  const quotationNumber =
    context.quotationNumber?.trim() || lookup?.quotationNumber?.trim() || "";

  const enquiryStage =
    enquiryId && enquiryNumber
      ? {
          stage: "enquiry",
          documentId: enquiryId,
          documentNumber: enquiryNumber,
        }
      : null;
  const quotationStage =
    quotationId && quotationNumber
      ? {
          stage: "quotation",
          documentId: quotationId,
          documentNumber: quotationNumber,
        }
      : null;

  if (context.currentStage === "enquiry") {
    return { previous: null, next: quotationStage };
  }
  if (context.currentStage === "sales_order") {
    return { previous: enquiryStage, next: quotationStage };
  }
  if (context.currentStage === "final_order") {
    return { previous: quotationStage, next: null };
  }
  return { previous: enquiryStage, next: null };
}

export async function getReferenceQuickLinks(
  referenceId: string,
  context: ReferenceQuickLinksContext
): Promise<DocumentQuickLink[]> {
  const trimmed = referenceId.trim();
  if (!trimmed) return [];

  const currentId =
    context.currentStage === "enquiry"
      ? context.enquiryId
      : context.currentStage === "quotation"
        ? context.quotationId
        : context.currentStage === "final_order"
          ? context.finalOrderId
          : context.salesOrderId;
  const fromApi = await getReferenceQuickLinksFromApi(trimmed, currentId);
  const model =
    fromApi ?? (await getReferenceQuickLinksFallback(trimmed, context));

  return documentQuickLinksFromReferenceQuickLinks(model);
}
