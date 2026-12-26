"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { createRole } from "@/features/roles/api/create-role";
import { RoleApiDialog } from "@/features/roles/components/role-api-dialog";
import { usePermissionsList } from "@/features/roles/hooks/use-permissions-list";
import { rolesForAssignment } from "@/features/roles/model/roles-for-assignment";
import { useRolesList } from "@/features/roles/hooks/use-roles-list";
import { createUser } from "@/features/users/api/create-user";
import { resetUserPassword } from "@/features/users/api/reset-user-password";
import { updateUserById } from "@/features/users/api/update-user";
import { UserAccessDialog } from "@/features/users/components/user-access-dialog";
import { EditUserDialog } from "@/features/users/components/edit-user-dialog";
import { NewUserDialog } from "@/features/users/components/new-user-dialog";
import { UsersScreen } from "@/features/users/components/users-screen";
import { listUsers } from "@/features/users/api/list-users";
import {
  parseUsersListUrl,
  usersListApiStatus,
  usersListUrlPatch,
  type UsersListViewFilter,
} from "@/features/users/model/users-list-url";
import { toCreateUserRequest } from "@/features/users/types/create-user.types";
import type { RoleOption } from "@/features/users/types/role-option";
import type { UserListItem } from "@/features/users/types/user-list-item";
import {
  joinPersonName,
  splitPersonName,
} from "@/features/users/types/user-profile.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { useConsolidatedBrowseListQuery } from "@/lib/hooks/use-consolidated-browse-list-query";
import { ERP_LIST_PAGE_SIZE } from "@/lib/list-pagination";
import { createQueryKey } from "@/lib/query/query-keys";

const PAGE_SIZE = ERP_LIST_PAGE_SIZE;

export function UsersPageClient() {
  const auth = useAuth();
  const canManage = useRequirePermission("users.manage");
  const canManageRoles = auth.hasPermission("roles.manage");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const rolesQuery = useRolesList({ enabled: canManage });
  const permissionsQuery = usePermissionsList({
    enabled: canManage && canManageRoles,
  });
  const urlState = React.useMemo(
    () => parseUsersListUrl(searchParams),
    [searchParams]
  );
  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + usersListUrlPatch(next));
    },
    [pathname, router, urlState]
  );
  const [newUserOpen, setNewUserOpen] = React.useState(false);
  const [createRoleOpen, setCreateRoleOpen] = React.useState(false);
  const [roleToSelect, setRoleToSelect] = React.useState<string | null>(null);
  const [editOpen, setEditOpen] = React.useState(false);
  const [editUser, setEditUser] = React.useState<UserListItem | null>(null);
  const [statusUpdatingUserId, setStatusUpdatingUserId] = React.useState<
    string | null
  >(null);
  const listQuery = useConsolidatedBrowseListQuery({
    queryKey: createQueryKey("users", "list"),
    page: urlState.page,
    listQuery: {
      limit: PAGE_SIZE,
      status: usersListApiStatus(urlState.statusView),
    },
    enabled: canManage,
    fetchPage: listUsers,
  });

  const usersForTable = React.useMemo((): UserListItem[] => {
    return listQuery.presentation.items.map((user) => {
      const { firstName, lastName } = splitPersonName(user.name);
      return {
        id: user.id,
        username: user.login,
        firstName,
        lastName,
        role: user.role,
        status: user.status,
        phone: user.phone,
      };
    });
  }, [listQuery.presentation.items]);
  const roleCodes = React.useMemo(
    () => (rolesQuery.data ?? []).map((role) => role.code),
    [rolesQuery.data]
  );

  const roles = React.useMemo<RoleOption[]>(
    () =>
      rolesForAssignment(rolesQuery.data ?? []).map((role) => ({
        code: role.code,
        name: role.name,
      })),
    [rolesQuery.data]
  );

  const openEdit = React.useCallback((user: UserListItem) => {
    setEditUser(user);
    setEditOpen(true);
  }, []);

  const openCreateRole = React.useCallback(() => {
    if (!canManageRoles) {
      toast.error("Cannot create role", {
        description: "You need roles.manage to add a role here.",
      });
      return;
    }
    setCreateRoleOpen(true);
  }, [canManageRoles]);

  const invalidateUsers = React.useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: createQueryKey("users", "list"),
    });
  }, [queryClient]);

  const handleUserStatusChange = React.useCallback(
    async (userId: string, status: "active" | "disabled") => {
      if (status === "disabled" && auth.user?.id === userId) {
        toast.error("Cannot disable your account", {
          description: "You cannot disable your own account.",
        });
        return;
      }
      setStatusUpdatingUserId(userId);
      try {
        await updateUserById(userId, { status });
        await invalidateUsers();
        toast.success(status === "active" ? "User activated" : "User disabled");
      } catch (error) {
        toast.error("Could not update user", {
          description: userFacingApiMessage(error),
        });
      } finally {
        setStatusUpdatingUserId(null);
      }
    },
    [auth.user?.id, invalidateUsers]
  );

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
        users={usersForTable}
        roles={roles}
        statusView={urlState.statusView}
        onStatusViewChange={(statusView: UsersListViewFilter) =>
          replaceListUrl({ statusView, page: 1 })
        }
        isLoading={listQuery.isLoading}
        isError={listQuery.isError}
        errorMessage={userFacingApiMessage(listQuery.error)}
        onRetry={() => void listQuery.refetch()}
        total={listQuery.presentation.total}
        offset={listQuery.presentation.offset}
        limit={listQuery.presentation.limit}
        onPageChange={(nextOffset) =>
          replaceListUrl({ page: listQuery.pageFromNextOffset(nextOffset) })
        }
        onEditUser={openEdit}
        onUserStatusChange={handleUserStatusChange}
        currentUserId={auth.user?.id}
        statusUpdatingUserId={statusUpdatingUserId}
      />
      <NewUserDialog
        open={newUserOpen}
        onOpenChange={setNewUserOpen}
        roles={roles}
        roleToSelect={roleToSelect}
        onNewRole={openCreateRole}
        onCreateUser={async (values) => {
          try {
            await createUser(toCreateUserRequest(values));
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
      {editOpen && editUser ? (
        <EditUserDialog
          open={editOpen}
          user={editUser}
          permissionsAction={
            <UserAccessDialog
              user={editUser}
              catalogue={permissionsQuery.data ?? []}
              roles={rolesQuery.data ?? []}
              onSaved={async () => {
                if (editUser.id === auth.user?.id) await auth.reloadUser();
              }}
            />
          }
          roles={roles}
          roleToSelect={roleToSelect}
          onNewRole={openCreateRole}
          onOpenChange={setEditOpen}
          onSave={async (values) => {
            try {
              await updateUserById(editUser.id, {
                name: joinPersonName(values.firstName, values.lastName),
                phone:
                  values.mobile.trim() === "" ? null : values.mobile.trim(),
                role: values.role,
                status: values.status,
              });
              if (values.resetPassword?.trim()) {
                await resetUserPassword(
                  editUser.id,
                  values.resetPassword.trim()
                );
              }
              await invalidateUsers();
              if (values.role !== editUser.role) {
                await queryClient.invalidateQueries({
                  queryKey: createQueryKey("users", "permissions", {
                    userId: editUser.id,
                  }),
                });
                if (editUser.id === auth.user?.id) {
                  try {
                    await auth.reloadUser();
                  } catch {
                    toast.warning(
                      "User saved. Sign in again to refresh your access."
                    );
                  }
                }
              }
              toast.success("User updated");
            } catch (error) {
              await invalidateUsers();
              toast.error("Could not update user", {
                description: userFacingApiMessage(error),
              });
              throw error;
            }
          }}
        />
      ) : null}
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
