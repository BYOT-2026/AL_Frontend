"use client";

import * as React from "react";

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
import { ListActiveDisabledStatusFilter } from "@/components/shared/list-active-disabled-status-filter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { filterUsersBySearch } from "@/features/users/model/filter-users-by-search";
import type { UsersListViewFilter } from "@/features/users/model/users-list-url";
import { formatUserStatus } from "@/features/users/model/format-user-status";
import { resolveRoleDisplayName } from "@/features/users/model/resolve-role-display-name";
import type { RoleOption } from "@/features/users/types/role-option";
import type { UserListItem } from "@/features/users/types/user-list-item";
import {
  EMPTY_TABLE_CELL_CLASS,
  ERP_USERS_TABLE_CLASS,
  GLASS_TABLE_SHELL_CLASS,
  TABLE_ROW_ACTION_BUTTON_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const USER_TABLE_COLUMNS = 7;

export type UsersScreenProps = {
  className?: string;
  users?: UserListItem[];
  roles?: RoleOption[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  total?: number;
  offset?: number;
  limit?: number;
  onPageChange?: (offset: number) => void;
  onEditUser?: (user: UserListItem) => void;
  /** Inline activate / disable — PATCH `status`. */
  onUserStatusChange?: (
    userId: string,
    status: "active" | "disabled"
  ) => void | Promise<void>;
  currentUserId?: string;
  statusUpdatingUserId?: string | null;
  statusView?: UsersListViewFilter;
  onStatusViewChange?: (view: UsersListViewFilter) => void;
};

export function UsersScreen({
  className,
  users = [],
  roles = [],
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  total = 0,
  offset = 0,
  limit = 20,
  onPageChange,
  onEditUser,
  statusView = "active",
  onStatusViewChange,
}: UsersScreenProps) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const deferredSearchQuery = React.useDeferredValue(searchQuery);

  const visibleUsers = React.useMemo(
    () => filterUsersBySearch(users, deferredSearchQuery, roles),
    [users, deferredSearchQuery, roles]
  );

  const canPrev = offset > 0;
  const canNext = offset + limit < total;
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
              placeholder="Search users, roles, status…"
              aria-label="Search users"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            {onStatusViewChange ? (
              <ListActiveDisabledStatusFilter
                value={statusView}
                onValueChange={onStatusViewChange}
                aria-label="Filter users by status"
              />
            ) : null}
          </div>
          <p className="text-muted-foreground w-full text-sm sm:ml-auto sm:w-auto">
            {searchActive
              ? `${visibleUsers.length} matching user${visibleUsers.length === 1 ? "" : "s"}`
              : `${total} users`}
          </p>
        </div>

        {isError ? (
          <ErrorState
            title="Could not load users"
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
            <Table className={ERP_USERS_TABLE_CLASS}>
              <TableHeader>
                <TableRow>
                  <TableSerialHead />
                  <TableHead>Username</TableHead>
                  <TableHead>First name</TableHead>
                  <TableHead>Last name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableActionsHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && users.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={USER_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      Loading users…
                    </TableCell>
                  </TableRow>
                ) : visibleUsers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={USER_TABLE_COLUMNS}
                      className={EMPTY_TABLE_CELL_CLASS}
                    >
                      {searchActive
                        ? "No users match your search"
                        : statusFilterActive
                          ? "No users match this status filter"
                          : "No users to display"}
                    </TableCell>
                  </TableRow>
                ) : (
                  visibleUsers.map((user, index) => (
                    <TableRow key={user.id}>
                      <TableSerialCell serial={paginatedTableSerial(offset, index)} />
                      <TableCell>{user.username}</TableCell>
                      <TableCell>{user.firstName}</TableCell>
                      <TableCell>{user.lastName}</TableCell>
                      <TableCell>
                        {resolveRoleDisplayName(user.role, roles)}
                      </TableCell>
                      <TableCell>{formatUserStatus(user.status)}</TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className={TABLE_ROW_ACTION_BUTTON_CLASS}
                          onClick={() => onEditUser?.(user)}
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