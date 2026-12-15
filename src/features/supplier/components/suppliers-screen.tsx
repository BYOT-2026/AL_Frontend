"use client";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import {
  paginatedTableSerial,
  TableSerialCell,
  TableActionsHead,
  TableSerialHead,
} from "@/components/shared/table-serial-column";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { ListActiveDisabledStatusFilter } from "@/components/shared/list-active-disabled-status-filter";
import { ListSearchInput } from "@/components/ui/list-search-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatSupplierStatus } from "@/features/supplier/model/format-supplier-status";
import type { SuppliersListViewFilter } from "@/features/supplier/model/suppliers-list-url";
import type { Supplier } from "@/features/supplier/model/supplier.types";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  TABLE_ROW_ACTION_BUTTON_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const SUPPLIER_TABLE_COLUMNS = 6;

export type SuppliersScreenProps = {
  className?: string;
  suppliers?: Supplier[];
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  total?: number;
  offset?: number;
  limit?: number;
  onPageChange?: (offset: number) => void;
  onEditSupplier?: (supplier: Supplier) => void;
  statusView?: SuppliersListViewFilter;
  onStatusViewChange?: (view: SuppliersListViewFilter) => void;
};

export function SuppliersScreen({
  className,
  suppliers = [],
  searchQuery = "",
  onSearchQueryChange,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  total = 0,
  offset = 0,
  limit = 50,
  onPageChange,
  onEditSupplier,
  statusView = "active",
  onStatusViewChange,
}: SuppliersScreenProps) {
  const canPrev = offset > 0;
  const canNext = offset + limit < total;
  const searchActive = searchQuery.trim().length > 0;

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <ListSearchInput
              className="h-8 min-w-0 w-full flex-1 basis-[12rem] max-w-none sm:max-w-md"
              placeholder="Search suppliers…"
              aria-label="Search suppliers"
              value={searchQuery}
              onChange={(event) => onSearchQueryChange?.(event.target.value)}
            />
            {onStatusViewChange ? (
              <ListActiveDisabledStatusFilter
                value={statusView}
                onValueChange={onStatusViewChange}
                aria-label="Filter suppliers by status"
              />
            ) : null}
          </div>
          <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
            {searchActive ? `${total} matching supplier${total === 1 ? "" : "s"}` : `${total} suppliers`}
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Could not load suppliers"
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
          <div className={cn(GLASS_TABLE_SHELL_CLASS, "w-full")}>
            <Table className={ERP_DATA_TABLE_CLASS}>
              <TableHeader>
                <TableRow>
                  <TableSerialHead />
                  <TableHead>Name</TableHead>
                  <TableHead>Mobile Number</TableHead>
                  <TableHead>GSTIN</TableHead>
                  <TableHead>Status</TableHead>
                  <TableActionsHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && suppliers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={SUPPLIER_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                      Loading suppliers…
                    </TableCell>
                  </TableRow>
                ) : suppliers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={SUPPLIER_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                      {searchActive ? "No suppliers match your search" : "No suppliers to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  suppliers.map((supplier, index) => (
                    <TableRow key={supplier.id}>
                      <TableSerialCell serial={paginatedTableSerial(offset, index)} />
                      <TableCell className="max-w-[16rem] truncate" title={supplier.name}>
                        {supplier.name}
                      </TableCell>
                      <TableCell>{supplier.phone}</TableCell>
                      <TableCell>{supplier.gstin ?? "—"}</TableCell>
                      <TableCell>{formatSupplierStatus(supplier.status)}</TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className={TABLE_ROW_ACTION_BUTTON_CLASS}
                          onClick={() => onEditSupplier?.(supplier)}
                        >
                          Edit
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}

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
      </ContentArea>
    </PageContainer>
  );
}