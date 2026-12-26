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
import { UserRoleSelect } from "@/features/users/components/user-role-select";
import { UserStatusToggle } from "@/features/users/components/user-status-toggle";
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
import {
  GlassIamDialogScrollArea,
  glassIamDialogContentClassName,
  glassIamDialogFooterClassName,
} from "@/components/shared/glass-iam-dialog-layout";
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

export type EditUserDialogProps = {
  open: boolean;
  user: UserListItem | null;
  roles: RoleOption[];
  permissionsAction?: React.ReactNode;
  /** Fired when the operator chooses + New role (open create-role dialog). */
  onNewRole?: () => void;
  /** Select this role wire code after roles list updates (e.g. new role created). */
  roleToSelect?: string | null;
  onOpenChange: (open: boolean) => void;
  onSave: (values: AdminUserFormValues) => Promise<void>;
};

export function EditUserDialog({
  open,
  user,
  roles,
  permissionsAction,
  onNewRole,
  roleToSelect,
  onOpenChange,
  onSave,
}: EditUserDialogProps) {
  const [showResetPassword, setShowResetPassword] = React.useState(false);
  const [showNewPassword, setShowNewPassword] = React.useState(false);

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

  const resetPasswordValue = watch("resetPassword") ?? "";
  const resetPasswordStrength = evaluatePasswordStrength(resetPasswordValue);
  const resetPasswordBlocked =
    showResetPassword &&
    resetPasswordValue.length > 0 &&
    !resetPasswordStrength.isStrong;

  React.useEffect(() => {
    if (!open) {
      setShowResetPassword(false);
      setShowNewPassword(false);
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={glassIamDialogContentClassName()}
        showCloseButton
      >
        <DialogHeader className="shrink-0">
          <DialogTitle>Edit user — {user.username}</DialogTitle>
        </DialogHeader>
        <form
          className="flex min-h-0 flex-col"
          onSubmit={handleSubmit(async (values) => {
            const password = values.resetPassword?.trim() ?? "";
            if (showResetPassword && password) {
              if (!evaluatePasswordStrength(password).isStrong) {
                setError("resetPassword", { message: PASSWORD_STRENGTH_HINT });
                return;
              }
            }
            try {
              await onSave(values);
              onOpenChange(false);
            } catch {
              // Parent shows a toast; keep the dialog open.
            }
          })}
          noValidate
        >
          <GlassIamDialogScrollArea className="flex flex-col gap-4">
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
            <FormField
              label="Mobile"
              htmlFor="edit-user-mobile"
              error={errors.mobile?.message}
            >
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

            <Separator className="bg-border/60" />

            <Button
              type="button"
              variant="outline"
              className="dark:text-primary-foreground w-fit dark:border-transparent dark:bg-white dark:hover:bg-white/90"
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
                        onClick={() =>
                          setShowNewPassword((visible) => !visible)
                        }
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
          </GlassIamDialogScrollArea>

          <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
            {permissionsAction}
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={isSubmitting}
            >
              Back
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
