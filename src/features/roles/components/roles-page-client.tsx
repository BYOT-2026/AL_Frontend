"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { createRole } from "@/features/roles/api/create-role";
import { updateRoleById } from "@/features/roles/api/update-role";
import { RoleApiDialog } from "@/features/roles/components/role-api-dialog";
import { RolesScreen } from "@/features/roles/components/roles-screen";
import { usePermissionsList } from "@/features/roles/hooks/use-permissions-list";
import { useRolesList } from "@/features/roles/hooks/use-roles-list";
import {
  parseRolesListUrl,
  rolesListUrlPatch,
  type RolesListViewFilter,
} from "@/features/roles/model/roles-list-url";
import { permissionsForRolePicker } from "@/features/roles/types/permission-api.types";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

export function RolesPageClient() {
  const { user, reloadUser } = useAuth();
  const canManage = useRequirePermission("roles.manage");
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlState = React.useMemo(
    () => parseRolesListUrl(searchParams),
    [searchParams]
  );
  const replaceListUrl = React.useCallback(
    (patch: Partial<typeof urlState>) => {
      const next = { ...urlState, ...patch };
      router.replace(pathname + rolesListUrlPatch(next));
    },
    [pathname, router, urlState]
  );
  const rolesQuery = useRolesList({ enabled: canManage });
  const permissionsQuery = usePermissionsList({ enabled: canManage });
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [dialogMode, setDialogMode] = React.useState<"create" | "edit">(
    "create"
  );
  const [editingRole, setEditingRole] = React.useState<RoleApiItem | null>(
    null
  );
  const roleCodes = React.useMemo(
    () => (rolesQuery.data ?? []).map((role) => role.code),
    [rolesQuery.data]
  );
  const rolePickerPermissions = React.useMemo(
    () => permissionsForRolePicker(permissionsQuery.data ?? []),
    [permissionsQuery.data]
  );

  const openCreate = React.useCallback(() => {
    setDialogMode("create");
    setEditingRole(null);
    setDialogOpen(true);
  }, []);

  const openEdit = React.useCallback((role: RoleApiItem) => {
    setDialogMode("edit");
    setEditingRole(role);
    setDialogOpen(true);
  }, []);

  const headerActions = canManage ? (
    <Button
      type="button"
      size="sm"
      variant="saveSubmit"
      className="max-md:px-2.5"
      onClick={openCreate}
    >
      <span className="md:hidden">New</span>
      <span className="hidden md:inline">+ New Role</span>
    </Button>
  ) : null;

  if (!canManage) {
    return null;
  }

  return (
    <>
      <DashboardChrome title="Roles" actions={headerActions} />
      <RolesScreen
        roles={rolesQuery.data ?? []}
        isLoading={rolesQuery.isLoading}
        isError={rolesQuery.isError}
        errorMessage={userFacingApiMessage(rolesQuery.error)}
        onRetry={() => void rolesQuery.refetch()}
        onEditRole={canManage ? openEdit : undefined}
        statusView={urlState.statusView}
        onStatusViewChange={(statusView: RolesListViewFilter) =>
          replaceListUrl({ statusView })
        }
      />
      <RoleApiDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mode={dialogMode}
        role={editingRole}
        permissions={rolePickerPermissions}
        roleCodes={roleCodes}
        onSubmitRole={async (values) => {
          try {
            if (dialogMode === "create") {
              await createRole({
                code: values.code,
                name: values.name,
                permissions: values.permissions,
                superior_roles: values.superiorRoles,
              });
              toast.success("Role created");
            } else if (editingRole) {
              await updateRoleById(editingRole.id, {
                name: values.name,
                permissions: values.permissions,
                superior_roles: values.superiorRoles,
                ...(values.status !== undefined
                  ? { status: values.status }
                  : {}),
              });
              await queryClient.invalidateQueries({
                queryKey: createQueryKey("users", "permissions"),
              });
              if (user?.role === editingRole.code) {
                try {
                  await reloadUser();
                } catch {
                  toast.warning(
                    "Role saved. Sign in again to refresh your access."
                  );
                }
              }
              toast.success("Role updated");
            }
            await queryClient.invalidateQueries({
              queryKey: createQueryKey("roles", "list"),
            });
          } catch (error) {
            toast.error("Could not save role", {
              description: userFacingApiMessage(error),
            });
            throw error;
          }
        }}
      />
    </>
  );
}
