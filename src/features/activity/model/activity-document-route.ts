import { enquiryDetailTabQuery } from "@/features/enquiry/model/enquiry-detail-tab";
import { quotationDetailTabQuery } from "@/features/quotation/model/quotation-detail-tab";
import { salesOrderDetailTabQuery } from "@/features/sales-order/model/sales-order-detail-tab";
import { finalOrderDetailTabQuery } from "@/features/sales-order/model/final-order-detail-tab";
import type { ActivityDocumentType } from "@/features/activity/model/activity.types";
import {
  crmEnquiryDetailRoute,
  sellingFinalOrderDetailRoute,
  sellingQuotationDetailRoute,
  sellingSalesOrderDetailRoute,
} from "@/lib/routes/master-routes";

export function activityDocumentRoute(
  documentType: ActivityDocumentType,
  documentId: string,
  activityId?: string | null
): string {
  const id = documentId.trim();
  if (documentType === "enquiry") {
    return `${crmEnquiryDetailRoute(id)}${enquiryDetailTabQuery("activity", { activityId })}`;
  }
  if (documentType === "quotation") {
    return `${sellingQuotationDetailRoute(id)}${quotationDetailTabQuery("activity", { activityId })}`;
  }
  if (documentType === "sales_order") {
    return `${sellingSalesOrderDetailRoute(id)}${salesOrderDetailTabQuery("activity", { activityId })}`;
  }
  return `${sellingFinalOrderDetailRoute(id)}${finalOrderDetailTabQuery("activity")}`;
}

export function activityDocumentTypeFromQuickLink(
  documentType: string
): ActivityDocumentType | null {
  const token = documentType
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  if (token === "enquiry" || token === "enquiry_order") return "enquiry";
  if (token === "quotation" || token === "sales_quotation") return "quotation";
  if (token === "sales_order" || token === "salesorder") return "sales_order";
  if (token === "final_order") return "final_order";
  return null;
}
