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
import { ListSearchInput } from "@/components/ui/list-search-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Facility } from "@/features/facility/model/facility.types";
import { formatFacilityKind } from "@/features/facility/model/format-facility-kind";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  TABLE_ROW_ACTION_BUTTON_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const FACILITY_TABLE_COLUMNS = 6;

export type FacilitiesScreenProps = {
  className?: string;
  facilities?: Facility[];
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
  onEditFacility?: (facility: Facility) => void;
};

export function FacilitiesScreen({
  className,
  facilities = [],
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
  onEditFacility,
}: FacilitiesScreenProps) {
  const canPrev = offset > 0;
  const canNext = offset + limit < total;
  const searchActive = searchQuery.trim().length > 0;

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <ListSearchInput
            className="h-8 min-w-0 w-full flex-1 basis-[12rem] max-w-none sm:max-w-md"
            placeholder="Search facilities…"
            aria-label="Search facilities"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange?.(event.target.value)}
          />
          <p className="text-muted-foreground text-sm sm:ml-auto">
            {searchActive
              ? `${total} matching facilit${total === 1 ? "y" : "ies"}`
              : `${total} facilities`}
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Could not load facilities"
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
                  <TableHead>Kind</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Address</TableHead>
                  <TableActionsHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && facilities.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={FACILITY_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      Loading facilities…
                    </TableCell>
                  </TableRow>
                ) : facilities.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={FACILITY_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      {searchActive
                        ? "No facilities match your search"
                        : "No facilities to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  facilities.map((facility, index) => (
                    <TableRow key={facility.id}>
                      <TableSerialCell serial={paginatedTableSerial(offset, index)} />
                      <TableCell
                        className="max-w-[12rem] truncate"
                        title={facility.name}
                      >
                        {facility.name}
                      </TableCell>
                      <TableCell>{formatFacilityKind(facility.kind)}</TableCell>
                      <TableCell>{facility.phone ?? "—"}</TableCell>
                      <TableCell className="max-w-[14rem] truncate" title={facility.address ?? undefined}>
                        {facility.address ?? "—"}
                      </TableCell>
                      <TableCell>
                        {onEditFacility ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className={TABLE_ROW_ACTION_BUTTON_CLASS}
                            onClick={() => onEditFacility(facility)}
                          >
                            Edit
                          </Button>
                        ) : (
                          "—"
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