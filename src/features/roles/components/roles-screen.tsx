"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import {
  paginatedTableSerial,
  TableSerialCell,
  TableActionsHead,
  TableSerialHead,
} from "@/components/shared/table-serial-column";
import { ListSearchInput } from "@/components/ui/list-search-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { filterRolesBySearch } from "@/features/roles/model/filter-roles-by-search";
import { filterRolesByStatusView } from "@/features/roles/model/filter-roles-by-status-view";
import type { RolesListViewFilter } from "@/features/roles/model/roles-list-url";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import { formatUserStatus } from "@/features/users/model/format-user-status";
import { ListActiveDisabledStatusFilter } from "@/components/shared/list-active-disabled-status-filter";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  TABLE_ROW_ACTION_BUTTON_CLASS,
} from "@/lib/status-styles";
import {
  hasNextListPage,
  nextListPageOffset,
  previousListPageOffset,
} from "@/lib/list-pagination";
import { cn } from "@/lib/utils";

const ROLE_TABLE_COLUMNS = 5;
/** Matches users list page size; roles API returns all items — paginate client-side. */
const ROLES_PAGE_SIZE = 50;

export type RolesScreenProps = {
  className?: string;
  /** Roles from GET /api/v1/roles. */
  roles?: RoleApiItem[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  onEditRole?: (role: RoleApiItem) => void;
  statusView?: RolesListViewFilter;
  onStatusViewChange?: (view: RolesListViewFilter) => void;
};

/**
 * Roles list — glass table of role name, type, and permission count.
 */
export function RolesScreen({
  className,
  roles = [],
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  onEditRole,
  statusView = "active",
  onStatusViewChange,
}: RolesScreenProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const deferredSearchQuery = React.useDeferredValue(searchQuery);
  const [offset, setOffset] = React.useState(0);

  const statusFilteredRoles = React.useMemo(
    () => filterRolesByStatusView(roles, statusView),
    [roles, statusView]
  );

  const visibleRoles = React.useMemo(
    () => filterRolesBySearch(statusFilteredRoles, deferredSearchQuery),
    [statusFilteredRoles, deferredSearchQuery]
  );

  React.useEffect(() => {
    setOffset(0);
  }, [deferredSearchQuery, roles, statusView]);

  React.useEffect(() => {
    if (offset > 0 && offset >= visibleRoles.length) {
      setOffset(Math.max(0, visibleRoles.length - ROLES_PAGE_SIZE));
    }
  }, [offset, visibleRoles.length]);

  const paginatedRoles = React.useMemo(
    () => visibleRoles.slice(offset, offset + ROLES_PAGE_SIZE),
    [visibleRoles, offset]
  );

  const canPrev = offset > 0;
  const canNext = hasNextListPage(
    offset,
    paginatedRoles.length,
    visibleRoles.length
  );

  const searchActive = searchQuery.trim().length > 0;
  const statusFilterActive =
    onStatusViewChange != null && statusView !== "all";

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <ListSearchInput
              className="h-8 min-w-0 w-full flex-1 basis-[12rem] max-w-none sm:max-w-md"
              placeholder="Search roles, permissions, status…"
              aria-label="Search roles"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            {onStatusViewChange ? (
              <ListActiveDisabledStatusFilter
                value={statusView}
                onValueChange={onStatusViewChange}
                aria-label="Filter roles by status"
              />
            ) : null}
          </div>
          <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
            {searchActive
              ? `${visibleRoles.length} matching role${visibleRoles.length === 1 ? "" : "s"}`
              : isLoading && roles.length === 0
                ? "Loading roles…"
                : `${statusFilteredRoles.length} role${statusFilteredRoles.length === 1 ? "" : "s"}`}
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Could not load roles"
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
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Permissions</TableHead>
                <TableActionsHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && roles.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={ROLE_TABLE_COLUMNS}
                    className={EMPTY_TABLE_CELL_CLASS}
                  >
                    Loading roles…
                  </TableCell>
                </TableRow>
              ) : visibleRoles.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={ROLE_TABLE_COLUMNS}
                    className={EMPTY_TABLE_CELL_CLASS}
                  >
                    {searchActive
                      ? "No roles match your search"
                      : statusFilterActive
                        ? "No roles match this status filter"
                        : "No roles to display"}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedRoles.map((role, index) => (
                  <TableRow key={role.id}>
                    <TableSerialCell serial={paginatedTableSerial(offset, index)} />
                    <TableCell>{role.name}</TableCell>
                    <TableCell>{formatUserStatus(role.status)}</TableCell>
                    <TableCell>{role.permissions.length}</TableCell>
                    <TableCell>
                      {onEditRole ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className={TABLE_ROW_ACTION_BUTTON_CLASS}
                          onClick={() => onEditRole(role)}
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
            disabled={isLoading || !canPrev}
            onClick={() =>
              setOffset(previousListPageOffset(offset, ROLES_PAGE_SIZE))
            }
          >
            Previous
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isLoading || !canNext}
            onClick={() =>
              setOffset(
                nextListPageOffset(
                  offset,
                  paginatedRoles.length,
                  ROLES_PAGE_SIZE
                )
              )
            }
          >
            Next
          </Button>
        </div>
      </ContentArea>
    </PageContainer>
  );
}