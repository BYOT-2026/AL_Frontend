import { quotationDetailTabQuery } from "@/features/quotation/model/quotation-detail-tab";
import { sellingQuotationDetailRoute } from "@/lib/routes/master-routes";

export function quotationRouteAfterEnquirySubmit(quotationId: string): string {
  return `${sellingQuotationDetailRoute(quotationId)}${quotationDetailTabQuery("quotation")}`;
}