import type { DocumentQuickLink } from "@/components/shared/document-quick-links-rail";
import { formatSalesOrderNumberForDisplay } from "@/features/sales-order/model/format-sales-order-status";
import {
  sellingFinalOrderDetailRoute,
  sellingSalesOrderDetailRoute,
} from "@/lib/routes/master-routes";

export function finalOrderQuickLinks(input: {
  salesOrderId: string;
  salesOrderNumber: string;
  currentFinalOrderId: string;
  siblingFinalOrders: readonly {
    id: string;
    final_order_number: string;
  }[];
}): DocumentQuickLink[] {
  const salesOrderId = input.salesOrderId.trim();
  const links: DocumentQuickLink[] = [];
  if (salesOrderId) {
    links.push({
      id: `sales_order-${salesOrderId}`,
      label: formatSalesOrderNumberForDisplay(input.salesOrderNumber),
      href: sellingSalesOrderDetailRoute(salesOrderId),
    });
  }
  for (const order of input.siblingFinalOrders) {
    if (order.id === input.currentFinalOrderId) continue;
    links.push({
      id: `final_order-${order.id}`,
      label: formatSalesOrderNumberForDisplay(order.final_order_number),
      href: sellingFinalOrderDetailRoute(order.id),
    });
  }
  return links;
}
