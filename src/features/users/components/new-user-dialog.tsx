"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";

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
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { PasswordStrengthMeter } from "@/features/profile/components/password-strength-meter";
import {
  evaluatePasswordStrength,
  PASSWORD_STRENGTH_HINT,
} from "@/features/profile/lib/password-strength";
import {
  NEW_USER_DEFAULT_VALUES,
  newUserSchema,
  type NewUserFormValues,
} from "@/features/users/lib/new-user-schema";
import type { RoleOption } from "@/features/users/types/role-option";
import { focusFirstError } from "@/lib/forms/focus";
import {
  sanitizeMobileDigitsInput,
  sanitizePersonNameInput,
} from "@/lib/forms/validation";
import { GLASS_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type NewUserDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Roles available to assign — empty until IAM roles list is wired. */
  roles?: RoleOption[];
  /** Fired when the operator chooses + New role (open create-role dialog). */
  onNewRole?: () => void;
  /** Select this role wire code after roles list updates (e.g. new role created). */
  roleToSelect?: string | null;
  /** Called on valid submit — POST /api/v1/users. */
  onCreateUser?: (
    values: NewUserFormValues,
    profileFile?: File
  ) => void | Promise<void>;
};

/**
 * Owner create-user modal — username, password, required first name,
 * optional last name, role select with + New role linking to Roles.
 */
export function NewUserDialog({
  open,
  onOpenChange,
  roles = [],
  onNewRole,
  onCreateUser,
  roleToSelect,
}: NewUserDialogProps) {
  const [showPassword, setShowPassword] = React.useState(false);
  const [profileFile, setProfileFile] = React.useState<File | undefined>();
  const profileInputRef = React.useRef<HTMLInputElement>(null);

  const form = useForm<NewUserFormValues>({
    resolver: zodResolver(newUserSchema),
    defaultValues: NEW_USER_DEFAULT_VALUES,
    mode: "onSubmit",
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = form;

  const password = watch("password");
  const passwordStrong = evaluatePasswordStrength(password).isStrong;

  const roleOptions = React.useMemo(
    () => roles.map((role) => ({ value: role.code, label: role.name })),
    [roles]
  );

  React.useEffect(() => {
    if (!open) {
      reset(NEW_USER_DEFAULT_VALUES);
      setShowPassword(false);
      setProfileFile(undefined);
    }
  }, [open, reset]);

  React.useEffect(() => {
    if (!open || !roleToSelect) return;
    if (!roles.some((role) => role.code === roleToSelect)) return;
    setValue("role", roleToSelect, { shouldValidate: true });
  }, [open, roleToSelect, roles, setValue]);

  const onSubmit = handleSubmit(
    async (values) => {
      try {
        await onCreateUser?.(values, profileFile);
        onOpenChange(false);
      } catch {
        // Parent shows the error; keep the dialog open for corrections.
      }
    },
    (formErrors) => {
      focusFirstError(formErrors);
    }
  );

  const firstNameField = register("firstName");
  const lastNameField = register("lastName");
  const mobileField = register("mobile");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={GLASS_DIALOG_SHELL_CLASS}
        showCloseButton
      >
        <DialogHeader>
          <DialogTitle>New user</DialogTitle>
        </DialogHeader>

        <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
          <FormField
            label="Username"
            htmlFor="new-user-username"
            required
            error={errors.username?.message}
          >
            <Input
              id="new-user-username"
              autoComplete="off"
              aria-invalid={Boolean(errors.username) || undefined}
              disabled={isSubmitting}
              {...register("username")}
            />
          </FormField>

          <FormField
            label="Password"
            htmlFor="new-user-password"
            required
            description={PASSWORD_STRENGTH_HINT}
            error={errors.password?.message}
          >
            <InputGroup
              className={cn(
                errors.password && "border-destructive ring-destructive/20"
              )}
            >
              <InputGroupInput
                id="new-user-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password) || undefined}
                disabled={isSubmitting}
                {...register("password")}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="button"
                  size="icon-xs"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowPassword((visible) => !visible)}
                  disabled={isSubmitting}
                >
                  {showPassword ? (
                    <EyeOffIcon aria-hidden />
                  ) : (
                    <EyeIcon aria-hidden />
                  )}
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <PasswordStrengthMeter password={password} className="mt-2" />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="First name"
              htmlFor="new-user-first-name"
              required
              error={errors.firstName?.message}
            >
              <Input
                id="new-user-first-name"
                autoComplete="given-name"
                aria-invalid={Boolean(errors.firstName) || undefined}
                disabled={isSubmitting}
                name={firstNameField.name}
                ref={firstNameField.ref}
                onBlur={firstNameField.onBlur}
                onChange={(event) => {
                  event.target.value = sanitizePersonNameInput(
                    event.target.value
                  );
                  firstNameField.onChange(event);
                }}
              />
            </FormField>

            <FormField
              label="Last name"
              htmlFor="new-user-last-name"
              error={errors.lastName?.message}
            >
              <Input
                id="new-user-last-name"
                autoComplete="family-name"
                aria-invalid={Boolean(errors.lastName) || undefined}
                disabled={isSubmitting}
                name={lastNameField.name}
                ref={lastNameField.ref}
                onBlur={lastNameField.onBlur}
                onChange={(event) => {
                  event.target.value = sanitizePersonNameInput(
                    event.target.value
                  );
                  lastNameField.onChange(event);
                }}
              />
            </FormField>
          </div>

          <FormField
            label="Mobile number"
            htmlFor="new-user-mobile"
            error={errors.mobile?.message}
          >
            <Input
              id="new-user-mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              maxLength={10}
              pattern="[0-9]*"
              aria-invalid={Boolean(errors.mobile) || undefined}
              disabled={isSubmitting}
              name={mobileField.name}
              ref={mobileField.ref}
              onBlur={mobileField.onBlur}
              onChange={(event) => {
                event.target.value = sanitizeMobileDigitsInput(
                  event.target.value
                );
                mobileField.onChange(event);
              }}
            />
          </FormField>

          <FormField label="Profile photo" htmlFor="new-user-profile">
            <div className="flex items-center gap-2">
              <Input
                id="new-user-profile"
                ref={profileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={isSubmitting}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  setProfileFile(file);
                }}
              />
              {profileFile ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => {
                    setProfileFile(undefined);
                    if (profileInputRef.current) profileInputRef.current.value = "";
                  }}
                >
                  Clear
                </Button>
              ) : null}
            </div>
          </FormField>

          <FormField
            label="Role"
            htmlFor="new-user-role"
            required
            error={errors.role?.message}
          >
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <SearchableSelect
                  id="new-user-role"
                  value={field.value}
                  onValueChange={field.onChange}
                  options={roleOptions}
                  placeholder="Select a role"
                  searchPlaceholder="Search roles…"
                  emptyText="No matching roles."
                  noOptionsText="No roles yet."
                  aria-invalid={Boolean(errors.role) || undefined}
                  footerAction={{
                    label: "+ New role",
                    onSelect: () => onNewRole?.(),
                  }}
                />
              )}
            />
          </FormField>

          <DialogFooter className="border-border/60 bg-transparent">
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={isSubmitting}
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              variant="saveSubmit"
              disabled={isSubmitting || !passwordStrong}
            >
              {isSubmitting ? "Creating…" : "Create user"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
