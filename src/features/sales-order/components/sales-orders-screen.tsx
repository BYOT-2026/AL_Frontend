"use client";

import Link from "next/link";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { TableActionsHead } from "@/components/shared/table-serial-column";
import { Button, buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { ListSearchInput } from "@/components/ui/list-search-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TruncatedTextWithTooltip } from "@/components/shared/truncated-text-with-tooltip";
import { SalesOrderStatusBadge } from "@/features/sales-order/components/sales-order-status-badge";
import {
  formatSalesOrderDate,
  formatSalesOrderNumberForDisplay,
  salesOrderListActionLabel,
} from "@/features/sales-order/model/format-sales-order-status";
import { formatQuotationNumberForDisplay } from "@/features/quotation/model/format-quotation-status";
import {
  salesOrderListBackupExecutiveNames,
  salesOrderListBackupExecutivesLabel,
  salesOrderListPartyName,
  salesOrderListQuotationNumberLabel,
  salesOrderListSalesExecutiveName,
} from "@/features/sales-order/model/sales-order-list-display";
import type { SalesOrderListItem } from "@/features/sales-order/model/sales-order.types";
import {
  sellingQuotationDetailRoute,
  sellingSalesOrderDetailRoute,
} from "@/lib/routes/master-routes";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { ListBrowsePagination } from "@/components/shared/list-browse-pagination";
import { cn } from "@/lib/utils";

const TABLE_COLUMNS = 9;

const ROW_ACTION_CLASS = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "min-w-[4.5rem] justify-center"
);

export type SalesOrdersScreenProps = {
  items: SalesOrderListItem[];
  total: number;
  offset?: number;
  limit?: number;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onPageChange?: (offset: number) => void;
  searchQuery?: string;
  onSearchQueryChange?: (q: string) => void;
};

export function SalesOrdersScreen({
  items,
  total,
  offset = 0,
  limit = 50,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  onPageChange,
  searchQuery = "",
  onSearchQueryChange,
}: SalesOrdersScreenProps) {
  return (
    <PageContainer>
      <ContentArea className="gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <ListSearchInput
            className="h-8 w-full max-w-none min-w-0 flex-1 basis-[12rem] sm:max-w-md"
            placeholder="Search sales orders…"
            aria-label="Search sales orders"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange?.(event.target.value)}
          />
          <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
            {total} order{total === 1 ? "" : "s"}
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Could not load sales orders"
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
                  <TableHead>Party</TableHead>
                  <TableHead>Mobile number</TableHead>
                  <TableHead>Sales executive</TableHead>
                  <TableHead>Backup executive</TableHead>
                  <TableHead>From quotation</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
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
                      No sales orders yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((row) => {
                    const backupExecutiveLabel =
                      salesOrderListBackupExecutivesLabel(row);
                    const backupExecutiveNames =
                      salesOrderListBackupExecutiveNames(row);

                    return (
                      <TableRow key={row.id}>
                        <TableCell className="font-medium uppercase tabular-nums">
                          {formatSalesOrderNumberForDisplay(
                            row.salesOrderNumber
                          )}
                        </TableCell>
                        <TableCell className="max-w-[14rem]">
                          <TruncatedTextWithTooltip
                            text={salesOrderListPartyName(row)}
                          />
                        </TableCell>
                        <TableCell className="text-muted-foreground whitespace-nowrap">
                          {row.mobileNumber?.trim() || "—"}
                        </TableCell>
                        <TableCell className="max-w-[10rem] truncate">
                          {salesOrderListSalesExecutiveName(row)}
                        </TableCell>
                        <TableCell className="max-w-[12rem] text-center">
                          <TruncatedTextWithTooltip
                            text={
                              backupExecutiveLabel === "—"
                                ? ""
                                : backupExecutiveLabel
                            }
                            emptyPlaceholder="—"
                            maxWidthClass="max-w-[12rem]"
                            className="mx-auto text-center"
                            tooltipText={
                              backupExecutiveNames.length > 0
                                ? backupExecutiveNames.join("\n")
                                : undefined
                            }
                          />
                        </TableCell>
                        <TableCell className="max-w-[12rem] font-medium uppercase">
                          {row.quotationId?.trim() ? (
                            <Link
                              href={sellingQuotationDetailRoute(
                                row.quotationId
                              )}
                              className="uppercase hover:underline"
                              title={salesOrderListQuotationNumberLabel(row)}
                            >
                              {formatQuotationNumberForDisplay(
                                salesOrderListQuotationNumberLabel(row)
                              )}
                            </Link>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell>
                          <SalesOrderStatusBadge status={row.status} />
                        </TableCell>
                        <TableCell className="text-muted-foreground whitespace-nowrap">
                          {formatSalesOrderDate(row.orderDate)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Link
                            href={sellingSalesOrderDetailRoute(row.id)}
                            className={ROW_ACTION_CLASS}
                          >
                            {salesOrderListActionLabel(row.status)}
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })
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
