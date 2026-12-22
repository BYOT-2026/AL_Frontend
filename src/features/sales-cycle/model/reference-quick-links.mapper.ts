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
  sellingSalesOrderDetailRoute,
  sellingFinalOrderDetailRoute,
} from "@/lib/routes/master-routes";

export function normalizeReferenceQuickLinks(
  dto: ReferenceQuickLinksResponseDto,
  currentId?: string | null
): ReferenceQuickLinksModel {
  return {
    previous: null,
    next: null,
    items: dto.items
      .filter((item) => item.id !== currentId)
      .map((item) => ({
        stage: item.document_type,
        documentId: item.id,
        documentNumber: item.number,
      })),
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
  if (
    token === "sales_order" ||
    token === "salesorder" ||
    token === "sales-order"
  ) {
    return stage.documentNumber.trim() || "—";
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
  if (
    token === "sales_order" ||
    token === "salesorder" ||
    token === "sales-order"
  ) {
    return sellingSalesOrderDetailRoute(stage.documentId);
  }
  if (token === "final_order")
    return sellingFinalOrderDetailRoute(stage.documentId);
  return undefined;
}

export function documentQuickLinksFromReferenceQuickLinks(
  model: ReferenceQuickLinksModel
): DocumentQuickLink[] {
  const links: DocumentQuickLink[] = [];
  for (const entry of model.items ?? [model.previous, model.next]) {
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
