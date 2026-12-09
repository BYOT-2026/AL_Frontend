"use client";

import * as React from "react";

import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import { Button } from "@/components/ui/button";
import { ListSearchInput } from "@/components/ui/list-search-input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { filterUsersBySearch } from "@/features/users/model/filter-users-by-search";
import type { UserListItem } from "@/features/users/types/user-list-item";
import {
  EMPTY_TABLE_CELL_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const USER_TABLE_COLUMNS = 6;

export type UsersScreenProps = {
  className?: string;
  users?: UserListItem[];
  isLoading?: boolean;
  total?: number;
  offset?: number;
  limit?: number;
  onPageChange?: (offset: number) => void;
  onEditUser?: (user: UserListItem) => void;
};

export function UsersScreen({
  className,
  users = [],
  isLoading = false,
  total = 0,
  offset = 0,
  limit = 50,
  onPageChange,
  onEditUser,
}: UsersScreenProps) {
  const [searchQuery, setSearchQuery] = React.useState("");

  const visibleUsers = React.useMemo(
    () => filterUsersBySearch(users, searchQuery),
    [users, searchQuery]
  );

  if (isLoading) {
    return <PageContentSkeleton variant="table" className={className} />;
  }

  const canPrev = offset > 0;
  const canNext = offset + limit < total;
  const searchActive = searchQuery.trim().length > 0;

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <ListSearchInput
            className="max-w-none min-w-0 flex-1 sm:max-w-md"
            placeholder="Search users…"
            aria-label="Search users"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <p className="text-muted-foreground ml-auto text-sm">
            {searchActive
              ? `${visibleUsers.length} shown on this page`
              : `${total} users`}
          </p>
        </div>

        <div className={cn(GLASS_TABLE_SHELL_CLASS, "w-full")}>
          <Table>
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
              {visibleUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={USER_TABLE_COLUMNS} className={EMPTY_TABLE_CELL_CLASS}>
                    {searchActive ? "No users match your search" : "No users to display"}
                  </TableCell>
                </TableRow>
              ) : (
                visibleUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.username}</TableCell>
                    <TableCell>{user.firstName}</TableCell>
                    <TableCell>{user.lastName}</TableCell>
                    <TableCell className="font-mono text-xs">{user.role}</TableCell>
                    <TableCell>{user.status}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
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