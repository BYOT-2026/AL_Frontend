"use client";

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
  formatStockAdjustmentListReference,
  type StockAdjustmentListRowContext,
} from "@/features/stock-adjustment/model/stock-adjustment-reference";
import {
  stockAdjustmentCreatedByLabel,
  stockAdjustmentFacilityLabel,
  stockAdjustmentListItemDetailsFromRow,
} from "@/features/stock-adjustment/model/stock-adjustment-list-display";
import type { StockAdjustment } from "@/features/stock-adjustment/model/stock-adjustment.types";
import { formatItemStatus } from "@/features/item/model/format-item-status";
import { formatSignedInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import {
  resolveItemStatusForStockOpsListRow,
  type ItemCatalogStatusLookup,
} from "@/lib/inventory/item-catalog-status-lookup";
import { isZeroInventoryQty } from "@/lib/inventory/inventory-qty-math";
import { formatAdjustmentTagForDisplay } from "@/lib/settings/adjustment-tag-setting";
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

const ADJUSTMENT_TABLE_COLUMNS = 9;

const EMPTY_ITEM_STATUS_LOOKUP: ItemCatalogStatusLookup = new Map();

export type StockAdjustmentsListScreenProps = {
  className?: string;
  /** When true, omits outer page padding (parent supplies `PageContainer`). */
  embedded?: boolean;
  adjustments?: StockAdjustment[];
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

function qtyDeltaToneClass(qtyDelta: string): string {
  if (qtyDelta === "" || isZeroInventoryQty(qtyDelta)) {
    return "text-muted-foreground";
  }
  if (qtyDelta.trim().startsWith("-")) {
    return "text-destructive font-medium";
  }
  return "font-medium text-status-success";
}

export function StockAdjustmentsListScreen({
  className,
  embedded = false,
  adjustments = [],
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
}: StockAdjustmentsListScreenProps) {
  const canPrev = offset > 0;
  const canNext = offset + limit < total;

  const body = (
    <>
      {isError ? (
        <ErrorState
          title="Could not load adjustments"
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
                  <TableHead className="whitespace-nowrap">Facility</TableHead>
                  <TableHead className="whitespace-nowrap">Delta</TableHead>
                  <TableHead className="whitespace-nowrap">
                    Adjustment tag
                  </TableHead>
                  <TableHead className={REMARKS_TABLE_HEAD_CLASS}>Remarks</TableHead>
                  <TableHead className="whitespace-nowrap">Created by</TableHead>
                  <TableHead className="whitespace-nowrap">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && adjustments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={ADJUSTMENT_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      Loading adjustments…
                    </TableCell>
                  </TableRow>
                ) : adjustments.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={ADJUSTMENT_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      {searchActive
                        ? "No adjustments match your search on this page"
                        : "No adjustments to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  adjustments.map((row, index) => {
                    const listContext: StockAdjustmentListRowContext = {
                      offset,
                      index,
                      total,
                    };
                    const itemDetails =
                      stockAdjustmentListItemDetailsFromRow(row);
                    const facilityName = stockAdjustmentFacilityLabel(row);
                    const tagLabel =
                      row.destination?.trim() ?
                        formatAdjustmentTagForDisplay(row.destination)
                      : "—";

                    return (
                      <TableRow key={row.id}>
                        <TableCell className="font-mono text-xs whitespace-nowrap">
                          {formatStockAdjustmentListReference(row, listContext)}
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
                          className="max-w-[10rem] truncate whitespace-nowrap"
                          title={facilityName}
                        >
                          {facilityName}
                        </TableCell>
                        <TableCell
                          className={cn(
                            "tabular-nums whitespace-nowrap",
                            qtyDeltaToneClass(row.qtyDelta)
                          )}
                        >
                          {formatSignedInventoryQtyForDisplay(row.qtyDelta)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {tagLabel}
                        </TableCell>
                        <RemarksTableCell remarks={row.reason} />
                        <TableCell className="whitespace-nowrap">
                          {stockAdjustmentCreatedByLabel(row)}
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