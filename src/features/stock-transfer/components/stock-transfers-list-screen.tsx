"use client";

import { ArrowRight } from "lucide-react";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { RemarksTableCell } from "@/components/shared/remarks-table-cell";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  stockTransferCreatedByLabel,
  stockTransferListItemDetailsFromRow,
  stockTransferListPathFromRow,
} from "@/features/stock-transfer/model/stock-transfer-list-display";
import {
  formatStockTransferListReference,
  type StockTransferListRowContext,
} from "@/features/stock-transfer/model/stock-transfer-reference";
import type { StockTransfer } from "@/features/stock-transfer/model/stock-transfer.types";
import { formatItemStatus } from "@/features/item/model/format-item-status";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import {
  resolveItemStatusForStockOpsListRow,
  type ItemCatalogStatusLookup,
} from "@/lib/inventory/item-catalog-status-lookup";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  ERP_TABLE_ITEM_DETAILS_CELL_CLASS,
  ERP_TABLE_ITEM_DETAILS_HEAD_CLASS,
  ERP_TABLE_ITEM_DETAILS_INNER_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  REMARKS_TABLE_HEAD_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const TRANSFER_TABLE_COLUMNS = 8;

const EMPTY_ITEM_STATUS_LOOKUP: ItemCatalogStatusLookup = new Map();

export type StockTransfersListScreenProps = {
  className?: string;
  embedded?: boolean;
  transfers?: StockTransfer[];
  searchActive?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  total?: number;
  offset?: number;
  limit?: number;
  onPageChange?: (offset: number) => void;
  itemStatusLookup?: ItemCatalogStatusLookup;
};

export function StockTransfersListScreen({
  className,
  embedded = false,
  transfers = [],
  searchActive = false,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  total = 0,
  offset = 0,
  limit = 50,
  onPageChange,
  itemStatusLookup,
}: StockTransfersListScreenProps) {
  const canPrev = offset > 0;
  const canNext = offset + limit < total;

  const body = (
    <>
      {isError ? (
        <ErrorState
          title="Could not load transfers"
          description={
            errorMessage ??
            "Check that the API is running and you are signed in, then try again."
          }
        >
          {onRetry ? (
            <Button type="button" size="sm" variant="outline" onClick={onRetry}>
              Retry
            </Button>
          ) : null}
        </ErrorState>
      ) : (
        <>
          <div className={cn(GLASS_TABLE_SHELL_CLASS, "w-full overflow-x-auto")}>
            <Table className={ERP_DATA_TABLE_CLASS}>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">ID</TableHead>
                  <TableHead className={ERP_TABLE_ITEM_DETAILS_HEAD_CLASS}>
                    Item details
                  </TableHead>
                  <TableHead className="whitespace-nowrap">Item status</TableHead>
                  <TableHead className="whitespace-nowrap">Transfer path</TableHead>
                  <TableHead className="whitespace-nowrap">
                    Transfer quantity
                  </TableHead>
                  <TableHead className={REMARKS_TABLE_HEAD_CLASS}>Remarks</TableHead>
                  <TableHead className="whitespace-nowrap">Created by</TableHead>
                  <TableHead className="whitespace-nowrap">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && transfers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={TRANSFER_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      Loading transfers…
                    </TableCell>
                  </TableRow>
                ) : transfers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={TRANSFER_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      {searchActive
                        ? "No transfers match your search on this page"
                        : "No transfers to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  transfers.map((row, index) => {
                    const listContext: StockTransferListRowContext = {
                      offset,
                      index,
                      total,
                    };
                    const itemDetails = stockTransferListItemDetailsFromRow(row);
                    const transferPath = stockTransferListPathFromRow(row);

                    return (
                      <TableRow key={row.id}>
                        <TableCell className="font-mono text-xs whitespace-nowrap">
                          {formatStockTransferListReference(row, listContext)}
                        </TableCell>
                        <TableCell
                          className={cn(
                            ERP_TABLE_ITEM_DETAILS_CELL_CLASS,
                            "max-w-[18rem]"
                          )}
                        >
                          <div className={ERP_TABLE_ITEM_DETAILS_INNER_CLASS}>
                            <span
                              className="truncate font-medium"
                              title={itemDetails.title}
                            >
                              {itemDetails.title}
                            </span>
                            <span
                              className="text-muted-foreground truncate font-mono text-xs"
                              title={itemDetails.meta}
                            >
                              {itemDetails.meta}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {formatItemStatus(
                            resolveItemStatusForStockOpsListRow(
                              row.itemId,
                              row.itemStatus,
                              itemStatusLookup ?? EMPTY_ITEM_STATUS_LOOKUP
                            )
                          )}
                        </TableCell>
                        <TableCell
                          className="max-w-[16rem] whitespace-nowrap"
                          title={transferPath.title}
                        >
                          <span className="flex min-w-0 items-center justify-center gap-1.5">
                            <span className="truncate">
                              {transferPath.sourceName}
                            </span>
                            <ArrowRight
                              className="text-muted-foreground size-3.5 shrink-0"
                              aria-hidden
                            />
                            <span className="truncate">
                              {transferPath.destinationName}
                            </span>
                          </span>
                        </TableCell>
                        <TableCell className="tabular-nums whitespace-nowrap font-medium">
                          {formatInventoryQtyForDisplay(row.qty)}
                        </TableCell>
                        <RemarksTableCell remarks={row.reason} />
                        <TableCell className="whitespace-nowrap">
                          {stockTransferCreatedByLabel(row)}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm whitespace-nowrap">
                          {new Date(row.createdAt).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!canPrev}
              onClick={() => onPageChange?.(Math.max(0, offset - limit))}
            >
              Previous
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!canNext}
              onClick={() => onPageChange?.(offset + limit)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </>
  );

  if (embedded) {
    return (
      <ContentArea className={cn("gap-6", className)}>{body}</ContentArea>
    );
  }

  return (
    <PageContainer className={className}>
      <ContentArea className="gap-6">{body}</ContentArea>
    </PageContainer>
  );
}