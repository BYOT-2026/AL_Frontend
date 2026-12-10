"use client";

import * as React from "react";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { ListSearchInput } from "@/components/ui/list-search-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

const USER_TABLE_COLUMNS = 6;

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
  limit = 50,
  onPageChange,
  onEditUser,
  statusView = "active",
  onStatusViewChange,
}: UsersScreenProps) {
  const [searchQuery, setSearchQuery] = React.useState("");

  const visibleUsers = React.useMemo(
    () => filterUsersBySearch(users, searchQuery, roles),
    [users, searchQuery, roles]
  );

  const canPrev = offset > 0;
  const canNext = offset + limit < total;
  const searchActive = searchQuery.trim().length > 0;

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="gap-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <ListSearchInput
            className="max-w-none min-w-0 w-full sm:max-w-md sm:flex-1"
            placeholder="Search users, roles, status…"
            aria-label="Search users"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          {onStatusViewChange ? (
            <Select
              value={statusView}
              onValueChange={(value) =>
                onStatusViewChange(value as UsersListViewFilter)
              }
            >
              <SelectTrigger
                className="w-full sm:w-36"
                aria-label="Filter users by status"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active only</SelectItem>
                <SelectItem value="disabled">Disabled only</SelectItem>
                <SelectItem value="all">All users</SelectItem>
              </SelectContent>
            </Select>
          ) : null}
          <p className="text-muted-foreground text-sm sm:ml-auto">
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
                  <TableHead>Username</TableHead>
                  <TableHead>First name</TableHead>
                  <TableHead>Last name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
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
                      : "No users to display"}
                  </TableCell>
                </TableRow>
                ) : (
                  visibleUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>{user.username}</TableCell>
                      <TableCell>{user.firstName}</TableCell>
                      <TableCell>{user.lastName}</TableCell>
                      <TableCell>
                        {resolveRoleDisplayName(user.role, roles)}
                      </TableCell>
                      <TableCell>{formatUserStatus(user.status)}</TableCell>
                      <TableCell className="text-right">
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