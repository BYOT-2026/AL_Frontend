import type { DocumentQuickLink } from "@/components/shared/document-quick-links-rail";
import { formatEnquiryNumberForDisplay } from "@/features/enquiry/model/format-enquiry-status";
import { formatQuotationNumberForDisplay } from "@/features/quotation/model/format-quotation-status";
import type {
  ReferenceQuickLinkStage,
  ReferenceQuickLinksModel,
  ReferenceQuickLinksResponseDto,
} from "@/features/sales-cycle/model/reference-quick-links.types";
import {
  crmEnquiryDetailRoute,
  sellingQuotationDetailRoute,
} from "@/lib/routes/master-routes";

function normalizeStage(
  dto: ReferenceQuickLinksResponseDto["previous"]
): ReferenceQuickLinkStage | null {
  if (!dto) return null;
  return {
    stage: dto.stage,
    documentId: dto.document_id,
    documentNumber: dto.document_number,
  };
}

export function normalizeReferenceQuickLinks(
  dto: ReferenceQuickLinksResponseDto
): ReferenceQuickLinksModel {
  return {
    previous: normalizeStage(dto.previous ?? null),
    next: normalizeStage(dto.next ?? null),
  };
}

function stageLabel(stage: ReferenceQuickLinkStage): string {
  const token = stage.stage.trim().toLowerCase();
  if (token === "enquiry" || token === "enquiry_order") {
    const label = formatEnquiryNumberForDisplay(stage.documentNumber);
    return label === "—" ? stage.documentNumber : label;
  }
  if (token === "quotation" || token === "sales_quotation") {
    const label = formatQuotationNumberForDisplay(stage.documentNumber);
    return label === "—" ? stage.documentNumber : label;
  }
  return stage.documentNumber.trim() || "—";
}

function stageHref(stage: ReferenceQuickLinkStage): string | undefined {
  const token = stage.stage.trim().toLowerCase();
  if (token === "enquiry" || token === "enquiry_order") {
    return crmEnquiryDetailRoute(stage.documentId);
  }
  if (token === "quotation" || token === "sales_quotation") {
    return sellingQuotationDetailRoute(stage.documentId);
  }
  return undefined;
}

export function documentQuickLinksFromReferenceQuickLinks(
  model: ReferenceQuickLinksModel
): DocumentQuickLink[] {
  const links: DocumentQuickLink[] = [];
  for (const entry of [model.previous, model.next]) {
    if (!entry) continue;
    const href = stageHref(entry);
    links.push({
      id: `${entry.stage}-${entry.documentId}`,
      label: stageLabel(entry),
      href,
      disabled: !href,
    });
  }
  return links;
}