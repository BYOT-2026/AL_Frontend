"use client";

import { ContentArea, PageContainer } from "@/components/layouts/page";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCategoryLabel } from "@/features/roles/lib/role-permission-catalog";
import type { RoleListItem } from "@/features/roles/types/role-list-item";
import {
  EMPTY_TABLE_CELL_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const ROLE_TABLE_COLUMNS = 2;

function formatCategories(categoryPaths: string[]) {
  if (categoryPaths.length === 0) return "—";
  return categoryPaths.map(getCategoryLabel).join(", ");
}

export type RolesScreenProps = {
  className?: string;
  /** Roles to list — empty until IAM roles API is wired. */
  roles?: RoleListItem[];
};

/**
 * Roles list presentation — glass table of role names and category paths.
 * No mock rows; empty state until data is provided.
 */
export function RolesScreen({ className, roles = [] }: RolesScreenProps) {
  return (
    <PageContainer className={cn(className)}>
      <ContentArea className="gap-6">
        <div className={cn(GLASS_TABLE_SHELL_CLASS, "w-full")}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Categories</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {roles.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={ROLE_TABLE_COLUMNS}
                    className={EMPTY_TABLE_CELL_CLASS}
                  >
                    No roles to display
                  </TableCell>
                </TableRow>
              ) : (
                roles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell>{role.name}</TableCell>
                    <TableCell>
                      {formatCategories(role.categoryPaths)}
                    </TableCell>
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
