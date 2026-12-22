"use client";

import Link from "next/link";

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
import { QuotationStatusBadge } from "@/features/quotation/components/quotation-status-badge";
import {
  formatEnquiryDate,
  formatEnquiryNumberForDisplay,
} from "@/features/enquiry/model/format-enquiry-status";
import {
  formatQuotationNumberForDisplay,
  isQuotationDraftStatus,
} from "@/features/quotation/model/format-quotation-status";
import {
  quotationListBackupExecutiveNames,
  quotationListBackupExecutivesLabel,
} from "@/features/quotation/model/quotation-list-display";
import type { QuotationListItemModel } from "@/features/quotation/model/quotation.types";
import { sellingQuotationDetailRoute } from "@/lib/routes/master-routes";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { ListBrowsePagination } from "@/components/shared/list-browse-pagination";
import { cn } from "@/lib/utils";

const QUOTATION_TABLE_COLUMNS = 9;

const QUOTATION_ROW_ACTION_LINK_CLASS = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "min-w-[4.5rem] justify-center"
);

type QuotationsScreenProps = {
  items: QuotationListItemModel[];
  total: number;
  offset?: number;
  limit?: number;
  isLoading: boolean;
  error: unknown;
  onRetry?: () => void;
  onPageChange?: (nextOffset: number) => void;
  searchQuery?: string;
  onSearchQueryChange?: (q: string) => void;
};

export function QuotationsScreen({
  items,
  total,
  offset = 0,
  limit = 50,
  isLoading,
  error,
  onRetry,
  onPageChange,
  searchQuery = "",
  onSearchQueryChange,
}: QuotationsScreenProps) {
  const searchActive = searchQuery.trim().length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <ListSearchInput
          className="h-8 w-full max-w-none min-w-0 flex-1 basis-[12rem] sm:max-w-md"
          placeholder="Search quotations…"
          aria-label="Search quotations"
          value={searchQuery}
          onChange={(event) => onSearchQueryChange?.(event.target.value)}
        />
        <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
          {searchActive
            ? `${total} matching quotation${total === 1 ? "" : "s"}`
            : `${total} quotation${total === 1 ? "" : "s"}`}
        </p>
      </div>

      {error ? (
        <ErrorState title="Could not load quotations" description="Try again.">
          {onRetry ? (
            <Button type="button" size="sm" variant="outline" onClick={onRetry}>
              Retry
            </Button>
          ) : null}
        </ErrorState>
      ) : (
        <div className={cn(GLASS_TABLE_SHELL_CLASS, "w-full overflow-x-auto")}>
          <Table className={ERP_DATA_TABLE_CLASS}>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Customer / lead</TableHead>
                <TableHead>Mobile number</TableHead>
                <TableHead>Sales executive</TableHead>
                <TableHead>Backup executive</TableHead>
                <TableHead>From enquiry</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableActionsHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && items.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={QUOTATION_TABLE_COLUMNS}
                    className={EMPTY_TABLE_CELL_CLASS}
                  >
                    Loading quotations…
                  </TableCell>
                </TableRow>
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={QUOTATION_TABLE_COLUMNS}
                    className={EMPTY_TABLE_CELL_CLASS}
                  >
                    {searchActive
                      ? "No quotations match your search."
                      : "No quotations yet — create one to start selling"}
                  </TableCell>
                </TableRow>
              ) : (
                items.map((row) => {
                  const numberLabel = formatQuotationNumberForDisplay(
                    row.quotationNumber
                  );
                  const enquiryNumberLabel = formatEnquiryNumberForDisplay(
                    row.enquiryNumber ?? undefined
                  );
                  const hasEnquiry = Boolean(row.enquiryId?.trim());
                  const backupExecutiveLabel =
                    quotationListBackupExecutivesLabel(row);
                  const backupExecutiveNames =
                    quotationListBackupExecutiveNames(row);

                  return (
                    <TableRow key={row.id}>
                      <TableCell
                        className="max-w-[12rem] truncate font-medium uppercase"
                        title={numberLabel}
                      >
                        {numberLabel}
                      </TableCell>
                      <TableCell>
                        {row.customerName ?? row.leadName ?? "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {row.mobileNumber?.trim() || "—"}
                      </TableCell>
                      <TableCell className="max-w-[10rem] truncate">
                        {row.salesExecutiveName ?? "—"}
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
                      <TableCell
                        className="max-w-[12rem] truncate font-medium uppercase"
                        title={
                          hasEnquiry && enquiryNumberLabel !== "—"
                            ? enquiryNumberLabel
                            : undefined
                        }
                      >
                        {hasEnquiry ? enquiryNumberLabel : "—"}
                      </TableCell>
                      <TableCell>
                        <QuotationStatusBadge status={row.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {formatEnquiryDate(row.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={sellingQuotationDetailRoute(row.id)}
                          className={QUOTATION_ROW_ACTION_LINK_CLASS}
                        >
                          {isQuotationDraftStatus(row.status) ? "Edit" : "View"}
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

      <ListBrowsePagination
        offset={offset}
        limit={limit}
        total={total}
        itemCount={items.length}
        isLoading={isLoading}
        onPageChange={onPageChange}
      />
    </div>
  );
}