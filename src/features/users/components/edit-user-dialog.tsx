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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RoleOption } from "@/features/users/types/role-option";
import type { UserListItem } from "@/features/users/types/user-list-item";
import {
  optionalMobileDigits,
  optionalPersonName,
  requiredPersonName,
  sanitizeMobileDigitsInput,
  sanitizePersonNameInput,
} from "@/lib/forms/validation";
import { GLASS_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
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
  onOpenChange: (open: boolean) => void;
  onSave: (values: AdminUserFormValues) => Promise<void>;
  onDelete: (userId: string) => Promise<void>;
};

export function EditUserDialog({
  open,
  user,
  roles,
  onOpenChange,
  onSave,
  onDelete,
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
    formState: { errors, isSubmitting },
  } = form;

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
        className={cn(
          GLASS_DIALOG_SHELL_CLASS,
          "h-fit max-h-none overflow-visible sm:max-w-3xl"
        )}
        showCloseButton
      >
        <DialogHeader>
          <DialogTitle>Edit user — {user.username}</DialogTitle>
        </DialogHeader>
        <form
          className="flex flex-col gap-3"
          onSubmit={handleSubmit(async (values) => {
            await onSave(values);
            onOpenChange(false);
          })}
          noValidate
        >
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
                  <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                    <SelectTrigger id="edit-user-role" className="w-full">
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.code} value={role.code}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                  <Select value={field.value} onValueChange={field.onChange} disabled={isSubmitting}>
                    <SelectTrigger id="edit-user-status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="disabled">Disabled</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-3">
            <FormField label="Reset password" className="min-w-0">
              <Button
                type="button"
                variant="outline"
                className="w-full dark:border-transparent dark:bg-white dark:text-primary-foreground dark:hover:bg-white/90"
                disabled={isSubmitting || showResetPassword}
                onClick={() => setShowResetPassword(true)}
              >
                Reset password
              </Button>
            </FormField>

            {showResetPassword ? (
              <FormField
                label="New password"
                htmlFor="edit-user-reset-password"
                error={errors.resetPassword?.message}
                className="min-w-0"
              >
                <div className="relative">
                  <Input
                    id="edit-user-reset-password"
                    type={showNewPassword ? "text" : "password"}
                    autoComplete="new-password"
                    disabled={isSubmitting}
                    className="pr-9"
                    name={resetPasswordField.name}
                    ref={resetPasswordField.ref}
                    onBlur={resetPasswordField.onBlur}
                    onChange={resetPasswordField.onChange}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={showNewPassword ? "Hide password" : "Show password"}
                    className="text-muted-foreground absolute top-1/2 right-1 size-6 -translate-y-1/2"
                    onClick={() => setShowNewPassword((visible) => !visible)}
                    disabled={isSubmitting}
                  >
                    {showNewPassword ? (
                      <EyeOffIcon aria-hidden />
                    ) : (
                      <EyeIcon aria-hidden />
                    )}
                  </Button>
                </div>
              </FormField>
            ) : (
              <div className="min-w-0" aria-hidden />
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={isSubmitting}
              onClick={() => void onDelete(user.id)}
            >
              Delete
            </Button>
          </div>

          <DialogFooter className="border-border/60 bg-transparent">
            <DialogClose render={<Button type="button" variant="outline" />} disabled={isSubmitting}>
              Cancel
            </DialogClose>
            <Button type="submit" variant="saveSubmit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : "Save user"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}