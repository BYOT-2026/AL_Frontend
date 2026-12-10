"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useRequirePermission } from "@/features/auth/hooks/use-require-permission";
import { DashboardChrome } from "@/features/dashboard/providers/dashboard-chrome-provider";
import { createRole } from "@/features/roles/api/create-role";
import { updateRoleById } from "@/features/roles/api/update-role";
import { RoleApiDialog } from "@/features/roles/components/role-api-dialog";
import { filterRolesByStatusView } from "@/features/roles/model/filter-roles-by-status-view";
import {
  parseRolesListUrl,
  rolesListUrlPatch,
  type RolesListViewFilter,
} from "@/features/roles/model/roles-list-url";
import { rolesForAssignment } from "@/features/roles/model/roles-for-assignment";
import { RolesScreen } from "@/features/roles/components/roles-screen";
import { usePermissionsList } from "@/features/roles/hooks/use-permissions-list";
import { useRolesList } from "@/features/roles/hooks/use-roles-list";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";

export function RolesPageClient() {
  const canManage = useRequirePermission("roles.manage");
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlState = React.useMemo(
    () => parseRolesListUrl(searchParams),
    [searchParams]
  );
  const rolesQuery = useRolesList({ enabled: canManage });
  const allRoles = rolesQuery.data ?? [];
  const filteredRoles = React.useMemo(
    () => filterRolesByStatusView(allRoles, urlState.statusView),
    [allRoles, urlState.statusView]
  );
  const assignableRoles = React.useMemo(
    () => rolesForAssignment(allRoles),
    [allRoles]
  );
  const permissionsQuery = usePermissionsList({ enabled: canManage });
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [dialogMode, setDialogMode] = React.useState<"create" | "edit">("create");
  const [editingRole, setEditingRole] = React.useState<RoleApiItem | null>(null);
  const roleCodes = React.useMemo(
    () => assignableRoles.map((role) => role.code),
    [assignableRoles]
  );
  const replaceListUrl = React.useCallback(
    (statusView: RolesListViewFilter) => {
      router.replace(
        pathname + rolesListUrlPatch({ statusView })
      );
    },
    [pathname, router]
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
        roles={filteredRoles}
        statusView={urlState.statusView}
        onStatusViewChange={replaceListUrl}
        isLoading={rolesQuery.isLoading}
        isError={rolesQuery.isError}
        errorMessage={userFacingApiMessage(rolesQuery.error)}
        onRetry={() => void rolesQuery.refetch()}
        onEditRole={canManage ? openEdit : undefined}
      />
      <RoleApiDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        mode={dialogMode}
        role={editingRole}
        permissions={permissionsQuery.data ?? []}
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
                ...(values.status !== undefined ? { status: values.status } : {}),
              });
              toast.success("Role updated");
            }
            await queryClient.invalidateQueries({
              queryKey: createQueryKey("roles", "list"),
            });
          } catch (error) {
            toast.error("Could not save role", {
              description: userFacingApiMessage(error),
            });
          }
        }}
      />
    </>
  );
}