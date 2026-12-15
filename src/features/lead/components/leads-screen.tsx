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
import { ListActiveConvertedStatusFilter } from "@/components/shared/list-active-converted-status-filter";
import { ListSearchInput } from "@/components/ui/list-search-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatLeadStatus } from "@/features/lead/model/format-lead-status";
import type { LeadsListViewFilter } from "@/features/lead/model/leads-list-url";
import type { Lead } from "@/features/lead/model/lead.types";
import { isActiveLeadOrMock } from "@/lib/masters/master-record-status";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  TABLE_ROW_ACTION_BUTTON_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const LEAD_TABLE_COLUMNS = 6;

export type LeadsScreenProps = {
  className?: string;
  leads?: Lead[];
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
  onEditLead?: (lead: Lead) => void;
  onViewLead?: (lead: Lead) => void;
  statusView?: LeadsListViewFilter;
  onStatusViewChange?: (view: LeadsListViewFilter) => void;
};

export function LeadsScreen({
  className,
  leads = [],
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
  onEditLead,
  onViewLead,
  statusView = "active",
  onStatusViewChange,
}: LeadsScreenProps) {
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
              placeholder="Search leads…"
              aria-label="Search leads"
              value={searchQuery}
              onChange={(event) => onSearchQueryChange?.(event.target.value)}
            />
            {onStatusViewChange ? (
              <ListActiveConvertedStatusFilter
                value={statusView}
                onValueChange={onStatusViewChange}
                aria-label="Filter leads by status"
              />
            ) : null}
          </div>
          <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
            {searchActive
              ? `${total} matching lead${total === 1 ? "" : "s"}`
              : `${total} leads`}
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Could not load leads"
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
                  <TableHead>Mobile</TableHead>
                  <TableHead>GSTIN</TableHead>
                  <TableHead>Status</TableHead>
                  <TableActionsHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && leads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={LEAD_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                      Loading leads…
                    </TableCell>
                  </TableRow>
                ) : leads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={LEAD_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                      {searchActive ? "No leads match your search" : "No leads to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  leads.map((lead, index) => (
                    <TableRow key={lead.id}>
                      <TableSerialCell serial={paginatedTableSerial(offset, index)} />
                      <TableCell className="max-w-[12rem] truncate" title={lead.name}>
                        {lead.name}
                      </TableCell>
                      <TableCell>{lead.phone}</TableCell>
                      <TableCell>{lead.gstin ?? "—"}</TableCell>
                      <TableCell>{formatLeadStatus(lead.status)}</TableCell>
                      <TableCell>
                        {isActiveLeadOrMock(lead.status) ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className={TABLE_ROW_ACTION_BUTTON_CLASS}
                            onClick={() => onEditLead?.(lead)}
                          >
                            Edit
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className={TABLE_ROW_ACTION_BUTTON_CLASS}
                            onClick={() => onViewLead?.(lead)}
                          >
                            View
                          </Button>
                        )}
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