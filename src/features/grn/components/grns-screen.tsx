"use client";

import Link from "next/link";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button, buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { ListSearchInput } from "@/components/ui/list-search-input";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { GrnListStatusFilter } from "@/features/grn/components/grn-list-status-filter";
import {
  formatGrnDate,
  formatGrnNumberForDisplay,
  formatGrnStatus,
} from "@/features/grn/model/format-grn-status";
import type { GrnDetail } from "@/features/grn/model/grn.types";
import type { GrnsListStatusFilter } from "@/features/grn/model/grns-list-url";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { buyingGrnDetailRoute } from "@/lib/routes/master-routes";
import { cn } from "@/lib/utils";

const GRN_TABLE_COLUMNS = 8;

const GRN_ROW_ACTION_LINK_CLASS = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "min-w-[4.5rem] justify-center"
);

export type GrnsScreenProps = {
  className?: string;
  grns?: GrnDetail[];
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
  statusView?: GrnsListStatusFilter;
  onStatusViewChange?: (view: GrnsListStatusFilter) => void;
  onPrefetchGrn?: (grnId: string) => void;
};

export function GrnsScreen({
  className,
  grns = [],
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
  statusView = "all",
  onStatusViewChange,
  onPrefetchGrn,
}: GrnsScreenProps) {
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
              placeholder="Search ID, supplier, invoice…"
              aria-label="Search GRNs"
              value={searchQuery}
              onChange={(event) => onSearchQueryChange?.(event.target.value)}
            />
            {onStatusViewChange ? (
              <GrnListStatusFilter
                value={statusView}
                onValueChange={onStatusViewChange}
                aria-label="Filter GRNs by status"
              />
            ) : null}
          </div>
          <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
            {searchActive
              ? `${total} matching GRN${total === 1 ? "" : "s"}`
              : `${total} GRN${total === 1 ? "" : "s"}`}
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Could not load GRNs"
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
                  <TableHead>ID</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Invoice Number</TableHead>
                  <TableHead>Invoice date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="whitespace-nowrap">Created by</TableHead>
                  <TableHead>Created on</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && grns.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={GRN_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      Loading GRNs…
                    </TableCell>
                  </TableRow>
                ) : grns.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={GRN_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      {searchActive
                        ? "No GRNs match your search"
                        : "No GRNs to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  grns.map((grn) => {
                    const statusLabel = formatGrnStatus(grn.status);
                    const isDraft = grn.status.trim().toLowerCase() === "draft";
                    const grnIdLabel = formatGrnNumberForDisplay(grn.grnNumber);
                    return (
                      <TableRow key={grn.id}>
                        <TableCell
                          className="max-w-[12rem] truncate font-medium uppercase"
                          title={grnIdLabel}
                        >
                          {grnIdLabel}
                        </TableCell>
                        <TableCell
                          className="max-w-[14rem] truncate"
                          title={grn.supplierName ?? undefined}
                        >
                          {grn.supplierName ?? "—"}
                        </TableCell>
                        <TableCell>{grn.invoiceNumber ?? "—"}</TableCell>
                        <TableCell>{formatGrnDate(grn.invoiceDate)}</TableCell>
                        <TableCell>
                          <StatusBadge status={statusLabel} compact />
                        </TableCell>
                        <TableCell
                          className="max-w-[10rem] truncate whitespace-nowrap"
                          title={grn.createdByName ?? undefined}
                        >
                          {grn.createdByName ?? "—"}
                        </TableCell>
                        <TableCell>{formatGrnDate(grn.createdAt)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Link
                              href={buyingGrnDetailRoute(grn.id)}
                              className={GRN_ROW_ACTION_LINK_CLASS}
                              onMouseEnter={() => onPrefetchGrn?.(grn.id)}
                              onFocus={() => onPrefetchGrn?.(grn.id)}
                            >
                              {isDraft ? "Edit" : "View"}
                            </Link>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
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