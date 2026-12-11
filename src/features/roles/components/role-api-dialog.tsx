"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { RolePermissionsPicker } from "@/features/roles/components/role-permissions-picker";
import { UserStatusToggle } from "@/features/users/components/user-status-toggle";
import type { PermissionItem } from "@/features/roles/types/permission-api.types";
import type { RoleApiItem } from "@/features/roles/types/role-api.types";
import {
  roleNameProducesValidWireCode,
  wireRoleCodeFromRoleName,
} from "@/features/roles/model/wire-role-code";
import { requiredString } from "@/lib/forms/validation";
import { GLASS_IAM_DIALOG_SHELL_CLASS } from "@/lib/status-styles";

const roleApiFormSchema = z.object({
  name: requiredString("Role name is required").refine(
    (value) => roleNameProducesValidWireCode(value),
    {
      message:
        "Use a role name that starts with a letter (letters, digits, spaces, or underscores).",
    }
  ),
  permissions: z.array(z.string()).min(1, "Select at least one permission"),
  superiorRoles: z.array(z.string()),
  status: z.enum(["active", "disabled"]).optional(),
});

type RoleApiFormInput = z.infer<typeof roleApiFormSchema>;

export type RoleApiFormValues = RoleApiFormInput & {
  code: string;
  status?: "active" | "disabled";
};

export type RoleApiDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  role?: RoleApiItem | null;
  permissions: PermissionItem[];
  roleCodes: string[];
  onSubmitRole: (values: RoleApiFormValues) => Promise<void>;
};

export function RoleApiDialog({
  open,
  onOpenChange,
  mode,
  role,
  permissions,
  roleCodes,
  onSubmitRole,
}: RoleApiDialogProps) {
  const form = useForm<RoleApiFormInput>({
    resolver: zodResolver(roleApiFormSchema),
    defaultValues: {
      name: "",
      permissions: [],
      superiorRoles: [],
      status: "active",
    },
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = form;

  React.useEffect(() => {
    if (!open) return;
    if (mode === "edit" && role) {
      reset({
        name: role.name,
        permissions: role.permissions,
        superiorRoles: role.superiorRoles,
        status: role.status,
      });
      return;
    }
    reset({ name: "", permissions: [], superiorRoles: [], status: "active" });
  }, [open, mode, reset, role]);

  const superiorOptions = roleCodes.filter(
    (code) => mode !== "edit" || code !== role?.code
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={GLASS_IAM_DIALOG_SHELL_CLASS}
        showCloseButton
      >
        <DialogHeader className="shrink-0">
          <DialogTitle>
            {mode === "create" ? "New role" : "Edit role"}
            {mode === "edit" && role ? ` — ${role.name}` : ""}
          </DialogTitle>
        </DialogHeader>
        <form
          className="flex min-h-0 flex-1 flex-col gap-4"
          onSubmit={handleSubmit(async (formValues) => {
            const code =
              mode === "create"
                ? wireRoleCodeFromRoleName(formValues.name)
                : (role?.code ?? wireRoleCodeFromRoleName(formValues.name));
            try {
              await onSubmitRole({
                ...formValues,
                code,
                status:
                  mode === "edit" ? formValues.status : undefined,
              });
              onOpenChange(false);
            } catch {
              // Caller shows a toast; keep the dialog open with the user's input.
            }
          })}
          noValidate
        >
          <FormField
            className="shrink-0"
            label="Role name"
            htmlFor="role-name"
            required
            error={errors.name?.message}
          >
            <Input id="role-name" disabled={isSubmitting} {...register("name")} />
          </FormField>

          <Controller
            control={control}
            name="permissions"
            render={({ field }) => (
              <RolePermissionsPicker
                permissions={permissions}
                value={field.value}
                onChange={field.onChange}
                disabled={isSubmitting}
                error={errors.permissions?.message}
                toolbarTrailing={
                  mode === "edit" && role ? (
                    <Controller
                      control={control}
                      name="status"
                      render={({ field: statusField }) => (
                        <>
                          <label htmlFor="role-status" className="sr-only">
                            Status
                          </label>
                          <UserStatusToggle
                            id="role-status"
                            value={statusField.value ?? "active"}
                            onValueChange={statusField.onChange}
                            disabled={isSubmitting}
                            className="h-8 w-full"
                          />
                        </>
                      )}
                    />
                  ) : undefined
                }
              />
            )}
          />

          <div className="scrollbar-hidden max-h-28 shrink-0 space-y-2 overflow-y-auto overscroll-contain">
            <p className="text-sm font-medium">Superior roles</p>
            <Controller
              control={control}
              name="superiorRoles"
              render={({ field }) => (
                <div className="flex flex-wrap gap-3">
                  {superiorOptions.map((code) => {
                    const id = `superior-${code}`;
                    const checked = field.value.includes(code);
                    return (
                      <label key={code} htmlFor={id} className="inline-flex items-center gap-2 text-sm">
                        <Checkbox
                          id={id}
                          checked={checked}
                          disabled={isSubmitting}
                          onCheckedChange={(next) => {
                            field.onChange(
                              next === true
                                ? [...field.value, code]
                                : field.value.filter((c) => c !== code)
                            );
                          }}
                        />
                        {code}
                      </label>
                    );
                  })}
                </div>
              )}
            />
          </div>

          <DialogFooter className="border-border/60 shrink-0 bg-transparent">
            <DialogClose render={<Button type="button" variant="outline" />} disabled={isSubmitting}>
              Cancel
            </DialogClose>
            <Button
              type="submit"
              variant="saveSubmit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving…" : mode === "create" ? "Create role" : "Save role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}