"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { UserPermissionOverrides } from "@/features/users/components/user-permission-overrides";
import { UserRoleSelect } from "@/features/users/components/user-role-select";
import { UserStatusToggle } from "@/features/users/components/user-status-toggle";
import { useUserPermissions } from "@/features/users/hooks/use-user-permissions";
import { permissionOverrideCatalog } from "@/features/users/model/permission-override-catalog";
import type { PermissionItem } from "@/features/roles/types/permission-api.types";
import { PasswordStrengthMeter } from "@/features/profile/components/password-strength-meter";
import {
  evaluatePasswordStrength,
  PASSWORD_STRENGTH_HINT,
} from "@/features/profile/lib/password-strength";
import type { RoleOption } from "@/features/users/types/role-option";
import type { UserListItem } from "@/features/users/types/user-list-item";
import {
  optionalMobileDigits,
  optionalPersonName,
  requiredPersonName,
  sanitizeMobileDigitsInput,
  sanitizePersonNameInput,
} from "@/lib/forms/validation";
import { GLASS_IAM_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

const adminUserSchema = z.object({
  firstName: requiredPersonName("First name is required"),
  lastName: optionalPersonName(),
  mobile: optionalMobileDigits(),
  role: z.string().min(1),
  status: z.enum(["active", "disabled"]),
  resetPassword: z.string().optional(),
});

export type AdminUserFormValues = z.infer<typeof adminUserSchema>;

export type EditUserSavePayload = {
  user: AdminUserFormValues;
  grants: string[];
  revokes: string[];
  /** True when grant/revoke lists differ from GET /permissions on open. */
  permissionsDirty: boolean;
};

export type EditUserDialogProps = {
  open: boolean;
  user: UserListItem | null;
  roles: RoleOption[];
  permissionCatalog: PermissionItem[];
  rolePermissionsByCode: Readonly<Record<string, readonly string[]>>;
  /** Fired when the operator chooses + New role (open create-role dialog). */
  onNewRole?: () => void;
  /** Select this role wire code after roles list updates (e.g. new role created). */
  roleToSelect?: string | null;
  onOpenChange: (open: boolean) => void;
  onSave: (payload: EditUserSavePayload) => Promise<void>;
};

function permissionListsEqual(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort();
  const sortedB = [...b].sort();
  return sortedA.every((key, index) => key === sortedB[index]);
}

export function EditUserDialog({
  open,
  user,
  roles,
  permissionCatalog,
  rolePermissionsByCode,
  onNewRole,
  roleToSelect,
  onOpenChange,
  onSave,
}: EditUserDialogProps) {
  const [showResetPassword, setShowResetPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);
  const [grants, setGrants] = React.useState<string[]>([]);
  const [revokes, setRevokes] = React.useState<string[]>([]);
  const [permissionBaseline, setPermissionBaseline] = React.useState<{
    grants: string[];
    revokes: string[];
  } | null>(null);

  const permissionsQuery = useUserPermissions(user?.id ?? null, open && Boolean(user));

  const form = useForm<AdminUserFormValues>({
    resolver: zodResolver(adminUserSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      mobile: "",
      role: "",
      status: "active",
      resetPassword: "",
    },
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    setFocus,
    setValue,
    setError,
    clearErrors,
    watch,
    formState: { errors, isSubmitting },
  } = form;

  const selectedRole = watch("role");
  const resetPasswordValue = watch("resetPassword") ?? "";
  const resetPasswordStrength =
    evaluatePasswordStrength(resetPasswordValue);
  const resetPasswordBlocked =
    showResetPassword &&
    resetPasswordValue.length > 0 &&
    !resetPasswordStrength.isStrong;

  React.useEffect(() => {
    if (!permissionsQuery.data) return;
    const next = {
      grants: [...permissionsQuery.data.grants],
      revokes: [...permissionsQuery.data.revokes],
    };
    setGrants(next.grants);
    setRevokes(next.revokes);
    setPermissionBaseline(next);
  }, [permissionsQuery.data]);

  React.useEffect(() => {
    if (!open) {
      setShowResetPassword(false);
      setShowNewPassword(false);
      setPermissionBaseline(null);
      return;
    }
    if (!user) return;
    setShowResetPassword(false);
    setShowNewPassword(false);
    reset({
      firstName: user.firstName,
      lastName: user.lastName,
      mobile: user.phone ?? "",
      role: user.role,
      status: user.status === "disabled" ? "disabled" : "active",
      resetPassword: "",
    });
  }, [open, reset, user]);

  React.useEffect(() => {
    if (!open || !roleToSelect) return;
    if (!roles.some((role) => role.code === roleToSelect)) return;
    setValue("role", roleToSelect, { shouldValidate: true });
  }, [open, roleToSelect, roles, setValue]);

  React.useEffect(() => {
    if (showResetPassword) {
      setFocus("resetPassword");
    }
  }, [showResetPassword, setFocus]);

  const firstNameField = register("firstName");
  const lastNameField = register("lastName");
  const mobileField = register("mobile");
  const resetPasswordField = register("resetPassword");

  if (!user) return null;

  const rolePermissionKeys = rolePermissionsByCode[selectedRole] ?? [];
  const overrideCatalog = permissionOverrideCatalog(
    permissionCatalog,
    rolePermissionKeys,
    [...grants, ...revokes]
  );
  const permissionsDirty =
    permissionBaseline !== null &&
    (!permissionListsEqual(grants, permissionBaseline.grants) ||
      !permissionListsEqual(revokes, permissionBaseline.revokes));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(GLASS_IAM_DIALOG_SHELL_CLASS, "gap-0")}
        showCloseButton
      >
        <DialogHeader className="mb-4 shrink-0">
          <DialogTitle>Edit user — {user.username}</DialogTitle>
        </DialogHeader>
        <form
          className="flex min-h-0 min-w-0 flex-1 flex-col"
          onSubmit={handleSubmit(async (values) => {
            const password = values.resetPassword?.trim() ?? "";
            if (showResetPassword && password) {
              if (!evaluatePasswordStrength(password).isStrong) {
                setError("resetPassword", { message: PASSWORD_STRENGTH_HINT });
                return;
              }
            }
            try {
              await onSave({
                user: values,
                grants,
                revokes,
                permissionsDirty,
              });
              onOpenChange(false);
            } catch {
              // Parent shows a toast; keep the dialog open.
            }
          })}
          noValidate
        >
          <div className="scrollbar-hidden flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain pr-1">
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="First name"
              htmlFor="edit-user-first"
              required
              error={errors.firstName?.message}
              className="min-w-0"
            >
              <Input
                id="edit-user-first"
                disabled={isSubmitting}
                name={firstNameField.name}
                ref={firstNameField.ref}
                onBlur={firstNameField.onBlur}
                onChange={(e) => {
                  e.target.value = sanitizePersonNameInput(e.target.value);
                  firstNameField.onChange(e);
                }}
              />
            </FormField>
            <FormField
              label="Last name"
              htmlFor="edit-user-last"
              error={errors.lastName?.message}
              className="min-w-0"
            >
              <Input
                id="edit-user-last"
                disabled={isSubmitting}
                name={lastNameField.name}
                ref={lastNameField.ref}
                onBlur={lastNameField.onBlur}
                onChange={(e) => {
                  e.target.value = sanitizePersonNameInput(e.target.value);
                  lastNameField.onChange(e);
                }}
              />
            </FormField>
          </div>
          <FormField label="Mobile" htmlFor="edit-user-mobile" error={errors.mobile?.message}>
            <Input
              id="edit-user-mobile"
              disabled={isSubmitting}
              name={mobileField.name}
              ref={mobileField.ref}
              onBlur={mobileField.onBlur}
              onChange={(e) => {
                e.target.value = sanitizeMobileDigitsInput(e.target.value);
                mobileField.onChange(e);
              }}
            />
          </FormField>

          <div className="grid min-w-0 grid-cols-2 gap-3">
            <FormField
              label="Role"
              htmlFor="edit-user-role"
              required
              error={errors.role?.message}
              className="min-w-0"
            >
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <UserRoleSelect
                    id="edit-user-role"
                    value={field.value}
                    onValueChange={field.onChange}
                    roles={roles}
                    onNewRole={onNewRole}
                    allowDeselect
                    aria-invalid={Boolean(errors.role) || undefined}
                  />
                )}
              />
            </FormField>

            <FormField
              label="Status"
              htmlFor="edit-user-status"
              required
              error={errors.status?.message}
              className="min-w-0"
            >
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <UserStatusToggle
                    id="edit-user-status"
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(errors.status) || undefined}
                  />
                )}
              />
            </FormField>
          </div>

          <Separator className="bg-border/60 shrink-0" />

          <div className="flex shrink-0 flex-col gap-3">
            <Button
              type="button"
              variant="outline"
              className="w-fit dark:border-transparent dark:bg-white dark:text-primary-foreground dark:hover:bg-white/90"
              disabled={isSubmitting || showResetPassword}
              aria-expanded={showResetPassword}
              onClick={() => setShowResetPassword(true)}
            >
              Reset password
            </Button>

            {showResetPassword ? (
              <div className="flex flex-col gap-3">
                <FormField
                  label="New password"
                  htmlFor="edit-user-reset-password"
                  required
                  error={errors.resetPassword?.message}
                  description={PASSWORD_STRENGTH_HINT}
                >
                  <InputGroup
                    className={cn(
                      errors.resetPassword &&
                        "border-destructive ring-destructive/20"
                    )}
                  >
                    <InputGroupInput
                      id="edit-user-reset-password"
                      type={showNewPassword ? "text" : "password"}
                      autoComplete="new-password"
                      disabled={isSubmitting}
                      aria-invalid={Boolean(errors.resetPassword) || undefined}
                      name={resetPasswordField.name}
                      ref={resetPasswordField.ref}
                      onBlur={resetPasswordField.onBlur}
                      onChange={(event) => {
                        resetPasswordField.onChange(event);
                        clearErrors("resetPassword");
                      }}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        type="button"
                        size="icon-xs"
                        aria-label={
                          showNewPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowNewPassword((visible) => !visible)}
                        disabled={isSubmitting}
                      >
                        {showNewPassword ? (
                          <EyeOffIcon aria-hidden />
                        ) : (
                          <EyeIcon aria-hidden />
                        )}
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                </FormField>
                <PasswordStrengthMeter password={resetPasswordValue} />
              </div>
            ) : null}
          </div>

          <Separator className="bg-border/60 shrink-0" />

          <div className="flex shrink-0 flex-col gap-2">
            <p className="text-sm font-medium">Access overrides</p>
            <p className="text-muted-foreground text-xs leading-snug">
              Revoke removes permissions that the assigned role normally grants.
              Saved with PUT on this user&apos;s permission overrides.
            </p>
            {permissionsQuery.isLoading && !permissionsQuery.data ? (
              <p className="text-muted-foreground text-sm">Loading overrides…</p>
            ) : permissionsQuery.isError ? (
              <p className="text-destructive text-sm">
                Could not load permission overrides.
              </p>
            ) : (
              <UserPermissionOverrides
                catalog={overrideCatalog}
                grants={grants}
                revokes={revokes}
                rolePermissionKeys={rolePermissionKeys}
                showGrants
                disabled={isSubmitting}
                onChange={({ grants: nextGrants, revokes: nextRevokes }) => {
                  setGrants(nextGrants);
                  setRevokes(nextRevokes);
                }}
              />
            )}
          </div>
          </div>

          <DialogFooter className="border-border/60 mt-4 shrink-0 border-t pt-4">
            <DialogClose render={<Button type="button" variant="outline" />} disabled={isSubmitting}>
              Cancel
            </DialogClose>
            <Button
              type="submit"
              variant="saveSubmit"
              disabled={isSubmitting || resetPasswordBlocked}
            >
              {isSubmitting ? "Saving…" : "Save user"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}