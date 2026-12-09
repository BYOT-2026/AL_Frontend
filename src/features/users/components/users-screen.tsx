"use client";

import * as React from "react";

import { PageContentSkeleton } from "@/components/layouts/page-content-skeleton";
import { ContentArea, PageContainer } from "@/components/layouts/page";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { UserListItem } from "@/features/users/types/user-list-item";
import {
  EMPTY_TABLE_CELL_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const USER_TABLE_COLUMNS = 3;

export type UsersScreenProps = {
  className?: string;
  /** Users to list — empty until IAM users API is wired. */
  users?: UserListItem[];
  /** Shows table skeleton while the users query is pending. */
  isLoading?: boolean;
};

/**
 * Users list presentation — glass table of accounts.
 * No mock rows; empty state until data is provided.
 */
export function UsersScreen({
  className,
  users = [],
  isLoading = false,
}: UsersScreenProps) {
  if (isLoading) {
    return <PageContentSkeleton variant="table" className={className} />;
  }

  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="gap-6">
        <div className={cn(GLASS_TABLE_SHELL_CLASS, "w-full")}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Username</TableHead>
                <TableHead>First name</TableHead>
                <TableHead>Last name</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={USER_TABLE_COLUMNS}
                    className={EMPTY_TABLE_CELL_CLASS}
                  >
                    No users to display
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>{user.username}</TableCell>
                    <TableCell>{user.firstName}</TableCell>
                    <TableCell>{user.lastName}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </ContentArea>
    </PageContainer>
  );
}
