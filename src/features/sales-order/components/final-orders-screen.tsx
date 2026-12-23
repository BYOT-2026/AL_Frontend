"use client";

import Link from "next/link";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { ListBrowsePagination } from "@/components/shared/list-browse-pagination";
import { TableActionsHead } from "@/components/shared/table-serial-column";
import { TruncatedTextWithTooltip } from "@/components/shared/truncated-text-with-tooltip";
import { Button, buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FinalOrderStatusBadge } from "@/features/sales-order/components/final-order-status-badge";
import { finalOrderDetailTabQuery } from "@/features/sales-order/model/final-order-detail-tab";
import {
  finalOrderListActionLabel,
  isFinalOrderBilledStatus,
} from "@/features/sales-order/model/format-final-order-status";
import { formatSalesMoney } from "@/features/sales-order/model/format-sales-money";
import type { FinalOrderSummary } from "@/features/sales-order/model/sales-fulfillment";
import {
  formatSalesOrderDate,
  formatSalesOrderNumberForDisplay,
} from "@/features/sales-order/model/format-sales-order-status";
import {
  sellingFinalOrderDetailRoute,
  sellingSalesOrderDetailRoute,
} from "@/lib/routes/master-routes";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const TABLE_COLUMNS = 8;

const ROW_ACTION_CLASS = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "min-w-[4.5rem] justify-center"
);

export type FinalOrdersScreenProps = {
  items: FinalOrderSummary[];
  total: number;
  offset?: number;
  limit?: number;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onPageChange?: (offset: number) => void;
};

export function FinalOrdersScreen({
  items,
  total,
  offset = 0,
  limit = 50,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  onPageChange,
}: FinalOrdersScreenProps) {
  return (
    <PageContainer>
      <ContentArea className="gap-6">
        <p className="text-muted-foreground text-sm">
          {total} final order{total === 1 ? "" : "s"}
        </p>
        {isError ? (
          <ErrorState
            title="Could not load final orders"
            description={errorMessage ?? "Try again."}
          >
            {onRetry ? (
              <Button type="button" variant="outline" onClick={onRetry}>
                Retry
              </Button>
            ) : null}
          </ErrorState>
        ) : (
          <div
            className={cn(GLASS_TABLE_SHELL_CLASS, "w-full overflow-x-auto")}
          >
            <Table className={ERP_DATA_TABLE_CLASS}>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>From sale order</TableHead>
                  <TableHead>Tally Invoice</TableHead>
                  <TableHead>Party</TableHead>
                  <TableHead>Sales executive</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableActionsHead className="text-right" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      Loading…
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      No final orders yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium uppercase tabular-nums">
                        {formatSalesOrderNumberForDisplay(
                          row.final_order_number
                        )}
                      </TableCell>
                      <TableCell className="font-medium uppercase">
                        <Link
                          href={sellingSalesOrderDetailRoute(
                            row.sales_order_id
                          )}
                          className="hover:underline"
                        >
                          {formatSalesOrderNumberForDisplay(
                            row.sales_order_number
                          )}
                        </Link>
                      </TableCell>
                      <TableCell className="uppercase">
                        {row.tally_invoice_no?.trim() || "—"}
                      </TableCell>
                      <TableCell className="max-w-[14rem]">
                        <TruncatedTextWithTooltip
                          text={row.customer_name?.trim() || "—"}
                        />
                      </TableCell>
                      <TableCell className="max-w-[10rem]">
                        <TruncatedTextWithTooltip
                          text={row.sales_executive_name?.trim() || "—"}
                        />
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {formatSalesOrderDate(row.bill_date)}
                      </TableCell>
                      <TableCell>
                        <FinalOrderStatusBadge status={row.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-3">
                          <span className="text-muted-foreground tabular-nums">
                            {formatSalesMoney(row.total_amount)}
                          </span>
                          <Link
                            href={
                              isFinalOrderBilledStatus(row.status)
                                ? `${sellingFinalOrderDetailRoute(row.id)}${finalOrderDetailTabQuery("billing")}`
                                : sellingFinalOrderDetailRoute(row.id)
                            }
                            className={ROW_ACTION_CLASS}
                          >
                            {finalOrderListActionLabel(row.status)}
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
        {onPageChange && !isError ? (
          <ListBrowsePagination
            total={total}
            offset={offset}
            limit={limit}
            itemCount={items.length}
            onPageChange={onPageChange}
          />
        ) : null}
      </ContentArea>
    </PageContainer>
  );
}
