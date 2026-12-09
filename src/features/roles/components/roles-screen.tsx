"use client";

import { Button } from "@/components/ui/button";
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
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import {
  EMPTY_TABLE_CELL_CLASS,
  GLASS_TABLE_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const ROLE_TABLE_COLUMNS = 4;

export type RolesScreenProps = {
  className?: string;
  /** Roles from GET /api/v1/roles. */
  roles?: RoleApiItem[];
  isLoading?: boolean;
  onEditRole?: (role: RoleApiItem) => void;
};

/**
 * Roles list — glass table of role name, code, and permission count.
 */
export function RolesScreen({
  className,
  roles = [],
  isLoading = false,
  onEditRole,
}: RolesScreenProps) {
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
                <TableHead>Role</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead className="text-right">Actions</TableHead>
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
                    <TableCell className="font-mono text-xs">
                      {role.code}
                    </TableCell>
                    <TableCell>{role.permissions.length}</TableCell>
                    <TableCell className="text-right">
                      {onEditRole ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="dark:border-transparent dark:bg-white dark:text-primary-foreground dark:hover:bg-white/90"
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
      </ContentArea>
    </PageContainer>
  );
}