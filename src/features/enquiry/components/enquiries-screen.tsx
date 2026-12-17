"use client";

import Link from "next/link";

import { TruncatedTextWithTooltip } from "@/components/shared/truncated-text-with-tooltip";
import { TableActionsHead } from "@/components/shared/table-serial-column";
import { Button, buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { ListSearchInput } from "@/components/ui/list-search-input";
import { EnquiryListStatusCell } from "@/features/enquiry/components/enquiry-list-status-cell";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EnquiryListStatusFilter } from "@/features/enquiry/components/enquiry-list-status-filter";
import type { EnquiriesListStatusFilter } from "@/features/enquiry/model/enquiries-list-url";
import {
  enquiryBackupExecutivesDisplayName,
  enquiryPartyDisplayName,
  enquirySalesExecutiveDisplayName,
} from "@/features/enquiry/model/enquiry-display";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";
import {
  formatEnquiryDate,
  formatEnquiryNumberForDisplay,
  isEnquiryDraftStatus,
} from "@/features/enquiry/model/format-enquiry-status";
import { crmEnquiryDetailRoute } from "@/lib/routes/master-routes";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const ENQUIRY_TABLE_COLUMNS = 8;

const ENQUIRY_ROW_ACTION_LINK_CLASS = cn(
  buttonVariants({ variant: "outline", size: "sm" }),
  "min-w-[4.5rem] justify-center"
);

export function EnquiriesScreen({
  enquiries = [],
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
  salesExecutiveNameById,
  onPrefetchEnquiry,
}: {
  enquiries?: Enquiry[];
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  total?: number;
  offset?: number;
  limit?: number;
  onPageChange?: (nextOffset: number) => void;
  statusView?: EnquiriesListStatusFilter;
  onStatusViewChange?: (view: EnquiriesListStatusFilter) => void;
  salesExecutiveNameById?: ReadonlyMap<string, string>;
  onPrefetchEnquiry?: (enquiryId: string) => void;
}) {
  const canPrev = offset > 0;
  const canNext = offset + limit < total;
  const searchActive = searchQuery.trim().length > 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <ListSearchInput
            className="h-8 min-w-0 w-full flex-1 basis-[12rem] max-w-none sm:max-w-md"
            placeholder="Search enquiry.."
            aria-label="Search enquiries"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange?.(event.target.value)}
          />
          {onStatusViewChange ? (
            <EnquiryListStatusFilter
              value={statusView}
              onValueChange={onStatusViewChange}
            />
          ) : null}
        </div>
        <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
          {searchActive
            ? `${total} matching enquir${total === 1 ? "y" : "ies"}`
            : `${total} enquir${total === 1 ? "y" : "ies"}`}
        </p>
      </div>

      {isError ? (
        <ErrorState
          title="Could not load enquiries"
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
        <div className={cn(GLASS_TABLE_SHELL_CLASS, "w-full overflow-x-auto")}>
          <Table className={ERP_DATA_TABLE_CLASS}>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Party</TableHead>
                <TableHead>Mobile</TableHead>
                <TableHead>Sales executive</TableHead>
                <TableHead>Backup executive</TableHead>
                <TableHead>Status</TableHead>
                <TableActionsHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && enquiries.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={ENQUIRY_TABLE_COLUMNS}
                    className={EMPTY_TABLE_CELL_CLASS}
                  >
                    Loading enquiries…
                  </TableCell>
                </TableRow>
              ) : enquiries.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={ENQUIRY_TABLE_COLUMNS}
                    className={EMPTY_TABLE_CELL_CLASS}
                  >
                    {searchActive
                      ? "No enquiries match your search"
                      : "No enquiries yet — create one to start the pipeline"}
                  </TableCell>
                </TableRow>
              ) : (
                enquiries.map((row) => {
                  const numberLabel = formatEnquiryNumberForDisplay(
                    row.enquiryNumber
                  );
                  const partyLabel = enquiryPartyDisplayName(row);
                  const salesExecutiveName = enquirySalesExecutiveDisplayName(
                    row,
                    salesExecutiveNameById,
                    row.salesExecutive
                  );
                  const backupExecutiveLabel =
                    enquiryBackupExecutivesDisplayName(row);
                  const backupExecutiveNames = (row.backupExecutiveNames ?? [])
                    .map((name) => name?.trim() ?? "")
                    .filter((name) => name !== "");

                  return (
                    <TableRow key={row.id}>
                      <TableCell
                        className="max-w-[12rem] truncate font-medium"
                        title={numberLabel}
                      >
                        {numberLabel}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatEnquiryDate(row.enquiryDate)}
                      </TableCell>
                      <TableCell className="max-w-[14rem] text-center">
                        <TruncatedTextWithTooltip
                          text={partyLabel === "—" ? "" : partyLabel}
                          emptyPlaceholder="—"
                          maxWidthClass="max-w-[14rem]"
                          className="mx-auto text-center"
                        />
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">
                        {row.mobileNumber?.trim() || "—"}
                      </TableCell>
                      <TableCell
                        className="max-w-[10rem] truncate"
                        title={salesExecutiveName}
                      >
                        {salesExecutiveName}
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
                          alwaysShowTooltip={backupExecutiveNames.length > 1}
                        />
                      </TableCell>
                      <TableCell>
                        <EnquiryListStatusCell enquiry={row} />
                      </TableCell>
                      <TableCell>
                        <Link
                          href={crmEnquiryDetailRoute(row.id)}
                          className={ENQUIRY_ROW_ACTION_LINK_CLASS}
                          onClick={() => onPrefetchEnquiry?.(row.id)}
                        >
                          {isEnquiryDraftStatus(row.status) ? "Edit" : "View"}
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

      {total > limit ? (
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!canPrev}
            onClick={() => onPageChange?.(Math.max(0, offset - limit))}
          >
            Previous
          </Button>
          <span className="text-muted-foreground text-sm">
            Page {Math.floor(offset / limit) + 1} of{" "}
            {Math.max(1, Math.ceil(total / limit))}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!canNext}
            onClick={() => onPageChange?.(offset + limit)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}