"use client";

import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthenticatedQueriesEnabled } from "@/features/auth/hooks/use-authenticated-queries-enabled";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { getFinalOrder } from "@/features/sales-order/api/sales-fulfillment";
import { SalesOrderFinalOrderDialog } from "@/features/sales-order/components/sales-order-final-order-dialog";
import { createQueryKey } from "@/lib/query/query-keys";
import {
  SELLING_SALES_ORDERS_ROUTE,
  sellingSalesOrderDetailRoute,
} from "@/lib/routes/master-routes";

export function FinalOrderPageClient({
  finalOrderId,
}: {
  finalOrderId: string;
}) {
  const enabled = useAuthenticatedQueriesEnabled();
  const router = useRouter();
  const client = useQueryClient();
  const detail = useQuery({
    queryKey: createQueryKey("final-orders", "detail", finalOrderId),
    queryFn: () => getFinalOrder(finalOrderId),
    enabled,
  });
  return (
    <>
      <DashboardChrome
        title={detail.data?.final_order_number.toUpperCase() ?? "Final Order"}
      />
      {enabled && (
        <SalesOrderFinalOrderDialog
          id={finalOrderId}
          onClose={() =>
            router.push(
              detail.data
                ? sellingSalesOrderDetailRoute(detail.data.sales_order_id) +
                    "?tab=sales-cart"
                : SELLING_SALES_ORDERS_ROUTE
            )
          }
          onSaved={async () => {
            await Promise.all([
              client.invalidateQueries({
                queryKey: createQueryKey("sales-orders"),
              }),
              client.invalidateQueries({
                queryKey: createQueryKey("sales-ledgers"),
              }),
              client.invalidateQueries({
                queryKey: createQueryKey("references", "quick-links"),
              }),
            ]);
          }}
        />
      )}
    </>
  );
}
