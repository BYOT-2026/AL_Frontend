"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { NewUserDialog } from "@/features/users/components/new-user-dialog";
import { UsersScreen } from "@/features/users/components/users-screen";
import { useUsersList } from "@/features/users/hooks/use-users-list";
import type { RoleOption } from "@/features/users/types/role-option";

/**
 * Users — TanStack Query pending → Skeleton; empty until IAM list API lands.
 */
export default function UsersPage() {
  const router = useRouter();
  const usersQuery = useUsersList();
  const [newUserOpen, setNewUserOpen] = React.useState(false);
  /** Local role options until IAM roles list API is contracted. */
  const [roles] = React.useState<RoleOption[]>([]);

  const openNewUser = React.useCallback(() => {
    setNewUserOpen(true);
  }, []);

  const headerActions = React.useMemo(
    () => (
      <Button
        type="button"
        size="sm"
        variant="saveSubmit"
        onClick={openNewUser}
      >
        + New User
      </Button>
    ),
    [openNewUser]
  );

  return (
    <>
      <DashboardChrome title="Users" actions={headerActions} />
      <UsersScreen
        users={usersQuery.data ?? []}
        isLoading={usersQuery.isPending}
      />
      <NewUserDialog
        open={newUserOpen}
        onOpenChange={setNewUserOpen}
        roles={roles}
        onNewRole={() => {
          setNewUserOpen(false);
          router.push("/roles");
        }}
      />
    </>
  );
}
