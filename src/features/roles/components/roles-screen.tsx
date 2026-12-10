"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { ContentArea, PageContainer } from "@/components/layouts/page";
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
import type { RolesListViewFilter } from "@/features/roles/model/roles-list-url";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import { formatUserStatus } from "@/features/users/model/format-user-status";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_DATA_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  TABLE_ROW_ACTION_BUTTON_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const ROLE_TABLE_COLUMNS = 4;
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
  const [offset, setOffset] = React.useState(0);

  const visibleRoles = React.useMemo(
    () => filterRolesBySearch(roles, searchQuery),
    [roles, searchQuery]
  );

  React.useEffect(() => {
    setOffset(0);
  }, [searchQuery, roles, statusView]);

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
  const canNext = offset + ROLES_PAGE_SIZE < visibleRoles.length;

  const searchActive = searchQuery.trim().length > 0;

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <ListSearchInput
            className="max-w-none min-w-0 w-full sm:max-w-md sm:flex-1"
            placeholder="Search roles, permissions…"
            aria-label="Search roles"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          {onStatusViewChange ? (
            <Select
              value={statusView}
              onValueChange={(value) =>
                onStatusViewChange(value as RolesListViewFilter)
              }
            >
              <SelectTrigger
                className="w-full sm:w-36"
                aria-label="Filter roles by status"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active only</SelectItem>
                <SelectItem value="disabled">Disabled only</SelectItem>
                <SelectItem value="all">All roles</SelectItem>
              </SelectContent>
            </Select>
          ) : null}
          <p className="text-muted-foreground ml-auto text-sm">
            {searchActive
              ? `${visibleRoles.length} matching role${visibleRoles.length === 1 ? "" : "s"}`
              : isLoading && roles.length === 0
                ? "Loading roles…"
                : `${roles.length} roles`}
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
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead className="text-right">Actions</TableHead>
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
                      : "No roles to display"}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedRoles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell>{role.name}</TableCell>
                    <TableCell>{formatUserStatus(role.status)}</TableCell>
                    <TableCell>{role.permissions.length}</TableCell>
                    <TableCell className="text-right">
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
              setOffset(Math.max(0, offset - ROLES_PAGE_SIZE))
            }
          >
            Previous
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isLoading || !canNext}
            onClick={() => setOffset(offset + ROLES_PAGE_SIZE)}
          >
            Next
          </Button>
        </div>
      </ContentArea>
    </PageContainer>
  );
}