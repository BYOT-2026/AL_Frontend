"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { createRole } from "@/features/roles/api/create-role";
import { RoleApiDialog } from "@/features/roles/components/role-api-dialog";
import { usePermissionsList } from "@/features/roles/hooks/use-permissions-list";
import { useRolesList } from "@/features/roles/hooks/use-roles-list";
import { createUser } from "@/features/users/api/create-user";
import { deleteUserById } from "@/features/users/api/delete-user";
import { resetUserPassword } from "@/features/users/api/reset-user-password";
import { updateUserById } from "@/features/users/api/update-user";
import {
  EditUserDialog,
  type AdminUserFormValues,
} from "@/features/users/components/edit-user-dialog";
import { NewUserDialog } from "@/features/users/components/new-user-dialog";
import { UsersScreen } from "@/features/users/components/users-screen";
import { useUsersList } from "@/features/users/hooks/use-users-list";
import { toCreateUserRequest } from "@/features/users/types/create-user.types";
import type { RoleOption } from "@/features/users/types/role-option";
import type { UserListItem } from "@/features/users/types/user-list-item";
import { joinPersonName } from "@/features/users/types/user-profile.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = 50;

export default function UsersPage() {
  const auth = useAuth();
  const canManage = useRequirePermission("users.manage");
  const canManageRoles = auth.hasPermission("roles.manage");
  const queryClient = useQueryClient();
  const rolesQuery = useRolesList();
  const permissionsQuery = usePermissionsList();
  const [offset, setOffset] = React.useState(0);
  const [newUserOpen, setNewUserOpen] = React.useState(false);
  const [createRoleOpen, setCreateRoleOpen] = React.useState(false);
  const [roleToSelect, setRoleToSelect] = React.useState<string | null>(null);
  const [editOpen, setEditOpen] = React.useState(false);
  const [editUser, setEditUser] = React.useState<UserListItem | null>(null);
  const listQuery = useUsersList({
    limit: PAGE_SIZE,
    offset,
    enabled: canManage,
  });
  const roleCodes = React.useMemo(
    () => (rolesQuery.data ?? []).map((role) => role.code),
    [rolesQuery.data]
  );

  const roles = React.useMemo<RoleOption[]>(
    () =>
      (rolesQuery.data ?? []).map((role) => ({
        code: role.code,
        name: role.name,
      })),
    [rolesQuery.data]
  );

  const openEdit = React.useCallback((user: UserListItem) => {
    setEditUser(user);
    setEditOpen(true);
  }, []);

  const invalidateUsers = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("users", "list"),
    });
  }, [queryClient]);

  const headerActions = canManage ? (
    <Button
      type="button"
      size="sm"
      variant="saveSubmit"
      onClick={() => setNewUserOpen(true)}
    >
      + New User
    </Button>
  ) : null;

  if (!canManage) {
    return null;
  }

  return (
    <>
      <DashboardChrome title="Users" actions={headerActions} />
      <UsersScreen
        users={listQuery.data?.users ?? []}
        isLoading={listQuery.isPending}
        total={listQuery.data?.total ?? 0}
        offset={listQuery.data?.offset ?? offset}
        limit={listQuery.data?.limit ?? PAGE_SIZE}
        onPageChange={setOffset}
        onEditUser={canManage ? openEdit : undefined}
      />
      <NewUserDialog
        open={newUserOpen}
        onOpenChange={setNewUserOpen}
        roles={roles}
        roleToSelect={roleToSelect}
        onNewRole={() => {
          if (!canManageRoles) {
            toast.error("Cannot create role", {
              description: "You need roles.manage to add a role here.",
            });
            return;
          }
          setCreateRoleOpen(true);
        }}
        onCreateUser={async (values, profileFile) => {
          try {
            await createUser(toCreateUserRequest(values), profileFile);
            await invalidateUsers();
            toast.success("User created");
          } catch (error) {
            toast.error("Could not create user", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
      <EditUserDialog
        open={editOpen}
        user={editUser}
        roles={roles}
        onOpenChange={setEditOpen}
        onSave={async (values: AdminUserFormValues) => {
          if (!editUser) return;
          try {
            await updateUserById(editUser.id, {
              name: joinPersonName(values.firstName, values.lastName),
              phone: values.mobile.trim() === "" ? null : values.mobile.trim(),
              role: values.role,
              status: values.status,
            });
            if (values.resetPassword?.trim()) {
              await resetUserPassword(editUser.id, values.resetPassword.trim());
            }
            await invalidateUsers();
            toast.success("User updated");
          } catch (error) {
            toast.error("Could not update user", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
        onDelete={async (userId) => {
          try {
            await deleteUserById(userId, true);
            await invalidateUsers();
            toast.success("User deleted");
            setEditOpen(false);
          } catch (error) {
            toast.error("Could not delete user", {
              description: userFacingApiMessage(error),
            });
          }
        }}
      />
      {canManageRoles ? (
        <RoleApiDialog
          open={createRoleOpen}
          onOpenChange={setCreateRoleOpen}
          mode="create"
          permissions={permissionsQuery.data ?? []}
          roleCodes={roleCodes}
          onSubmitRole={async (values) => {
            try {
              const created = await createRole({
                code: values.code,
                name: values.name,
                permissions: values.permissions,
                superior_roles: values.superiorRoles,
              });
              await queryClient.invalidateQueries({
                queryKey: createQueryKey("roles", "list"),
              });
              setRoleToSelect(created.code);
              toast.success("Role created");
            } catch (error) {
              toast.error("Could not save role", {
                description: userFacingApiMessage(error),
              });
              throw error;
            }
          }}
        />
      ) : null}
    </>
  );
}