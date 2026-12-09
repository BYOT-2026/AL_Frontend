"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { CreateRoleDialog } from "@/features/roles/components/create-role-dialog";
import { RolesScreen } from "@/features/roles/components/roles-screen";
import type { RoleListItem } from "@/features/roles/types/role-list-item";

/**
 * Roles — list + create dialog until IAM roles list / create contracts land.
 * New User → + New role also lands here.
 */
export default function RolesPage() {
  const [createOpen, setCreateOpen] = React.useState(false);
  const [roles, setRoles] = React.useState<RoleListItem[]>([]);

  const openCreate = React.useCallback(() => {
    setCreateOpen(true);
  }, []);

  const handleCreateRole = React.useCallback((role: RoleListItem) => {
    setRoles((current) => [...current, role]);
  }, []);

  const headerActions = React.useMemo(
    () => (
      <Button
        type="button"
        size="sm"
        variant="saveSubmit"
        onClick={openCreate}
      >
        + New Role
      </Button>
    ),
    [openCreate]
  );

  return (
    <>
      <DashboardChrome title="Roles" actions={headerActions} />
      <RolesScreen roles={roles} />
      <CreateRoleDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreateRole={handleCreateRole}
      />
    </>
  );
}
