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
import { formatCustomerStatus } from "@/features/customer/model/format-customer-status";
import type { CustomersListViewFilter } from "@/features/customer/model/customers-list-url";
import type { Customer } from "@/features/customer/model/customer.types";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  TABLE_ROW_ACTION_BUTTON_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const CUSTOMER_TABLE_COLUMNS = 6;

export type CustomersScreenProps = {
  className?: string;
  customers?: Customer[];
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
  onEditCustomer?: (customer: Customer) => void;
  statusView?: CustomersListViewFilter;
  onStatusViewChange?: (view: CustomersListViewFilter) => void;
};

export function CustomersScreen({
  className,
  customers = [],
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
  onEditCustomer,
  statusView = "active",
  onStatusViewChange,
}: CustomersScreenProps) {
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
              placeholder="Search customers…"
              aria-label="Search customers"
              value={searchQuery}
              onChange={(event) => onSearchQueryChange?.(event.target.value)}
            />
            {onStatusViewChange ? (
              <ListActiveDisabledStatusFilter
                value={statusView}
                onValueChange={onStatusViewChange}
                aria-label="Filter customers by status"
              />
            ) : null}
          </div>
          <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
            {searchActive ? `${total} matching customer${total === 1 ? "" : "s"}` : `${total} customers`}
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Could not load customers"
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
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Mobile Number</TableHead>
                  <TableHead>GSTIN</TableHead>
                  <TableHead>Status</TableHead>
                  <TableActionsHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && customers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={CUSTOMER_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                      Loading customers…
                    </TableCell>
                  </TableRow>
                ) : customers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={CUSTOMER_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                      {searchActive ? "No customers match your search" : "No customers to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  customers.map((customer, index) => (
                    <TableRow key={customer.id}>
                      <TableSerialCell serial={paginatedTableSerial(offset, index)} />
                      <TableCell className="max-w-[12rem] truncate" title={customer.name}>
                        {customer.name}
                      </TableCell>
                      <TableCell>{customer.phone}</TableCell>
                      <TableCell>{customer.gstin ?? "—"}</TableCell>
                      <TableCell>{formatCustomerStatus(customer.status)}</TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className={TABLE_ROW_ACTION_BUTTON_CLASS}
                          onClick={() => onEditCustomer?.(customer)}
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