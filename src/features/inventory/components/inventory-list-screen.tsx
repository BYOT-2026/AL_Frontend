"use client";

import { ContentArea } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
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
  formatInventoryQtyForDisplay,
  inventoryItemDetailsMetaLine,
} from "@/features/inventory/model/inventory-display";
import type { InventoryItem } from "@/features/inventory/model/inventory.types";
import type { InventoryFacilityColumn } from "@/lib/inventory/inventory-facility-columns";
import { onHandAtFacilityId } from "@/lib/inventory/inventory-facility-columns";
import { formatMasterActiveDisabledStatus } from "@/lib/masters/master-record-status";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const INVENTORY_FIXED_COLUMNS = 3;

export type InventoryListScreenProps = {
  className?: string;
  facilityColumns?: InventoryFacilityColumn[];
  facilitiesLoading?: boolean;
  items?: InventoryItem[];
  searchActive?: boolean;
  statusFilterActive?: boolean;
  isLoading?: boolean;
  /** 403 from inventory list — show access message, not a retryable error. */
  accessDenied?: boolean;
  accessDeniedMessage?: string;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  total?: number;
  offset?: number;
  limit?: number;
  onPageChange?: (offset: number) => void;
};

export function InventoryListScreen({
  className,
  facilityColumns = [],
  facilitiesLoading = false,
  items = [],
  searchActive = false,
  statusFilterActive = false,
  isLoading = false,
  accessDenied = false,
  accessDeniedMessage,
  isError = false,
  errorMessage,
  onRetry,
  total = 0,
  offset = 0,
  limit = 50,
  onPageChange,
}: InventoryListScreenProps) {
  const canPrev = offset > 0;
  const canNext = offset + limit < total;
  const columnCount = INVENTORY_FIXED_COLUMNS + facilityColumns.length;
  const tableBusy =
    isLoading || (facilitiesLoading && items.length === 0);

  return (
    <ContentArea className={cn("gap-6", className)}>
        {accessDenied ? (
          <EmptyState
            title="Inventory is not available for your role"
            description={
              accessDeniedMessage ??
              "You do not have permission to view stock levels."
            }
          />
        ) : isError ? (
          <ErrorState
            title="Could not load inventory"
            description={
              errorMessage ??
              "Check that the API is running and you are signed in, then try again."
            }
          >
            {onRetry ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onRetry}
              >
                Retry
              </Button>
            ) : null}
          </ErrorState>
        ) : (
          <div className={cn(GLASS_TABLE_SHELL_CLASS, "w-full overflow-x-auto")}>
            <Table className={ERP_DATA_TABLE_CLASS}>
              <TableHeader>
                <TableRow>
                  <TableHead>Item details</TableHead>
                  <TableHead>Status</TableHead>
                  {facilityColumns.map((column) => (
                    <TableHead
                      key={column.facilityId}
                      className="max-w-[8rem] truncate text-right"
                      title={column.name}
                    >
                      {column.name}
                    </TableHead>
                  ))}
                  <TableHead className="text-right">Total Qty</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tableBusy && items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={columnCount}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      Loading inventory…
                    </TableCell>
                  </TableRow>
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={columnCount}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      {searchActive
                        ? "No items match your search"
                        : statusFilterActive
                          ? "No items match this status filter"
                          : "No inventory to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((item) => (
                    <TableRow key={item.itemId}>
                      <TableCell className="max-w-[18rem] whitespace-normal">
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span
                            className="truncate font-medium"
                            title={item.itemName}
                          >
                            {item.itemName}
                          </span>
                          <span
                            className="text-muted-foreground truncate font-mono text-xs"
                            title={inventoryItemDetailsMetaLine(item)}
                          >
                            {inventoryItemDetailsMetaLine(item)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {formatMasterActiveDisabledStatus(item.status)}
                      </TableCell>
                      {facilityColumns.map((column) => (
                        <TableCell
                          key={column.facilityId}
                          className="text-right tabular-nums"
                        >
                          {onHandAtFacilityId(
                            item.facilities,
                            column.facilityId
                          )}
                        </TableCell>
                      ))}
                      <TableCell className="text-right tabular-nums font-medium">
                        {formatInventoryQtyForDisplay(item.total)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {!isError ? (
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
        ) : null}
    </ContentArea>
  );
}