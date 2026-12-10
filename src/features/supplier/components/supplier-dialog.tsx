"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { SectionHeader } from "@/components/layouts/page";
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
import { Textarea } from "@/components/ui/textarea";
import {
  SUPPLIER_FORM_DEFAULTS,
  supplierFormSchema,
  type SupplierFormValues,
} from "@/features/supplier/model/supplier-form.schema";
import {
  isSupplierNameTaken,
  SUPPLIER_NAME_TAKEN_MESSAGE,
} from "@/features/supplier/model/supplier-name-uniqueness";
import { focusFirstError } from "@/lib/forms/focus";
import { sanitizeMobileDigitsInput } from "@/lib/forms/validation";
import { GLASS_IAM_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type SupplierDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  /** Names already captured in this session (frontend uniqueness only). */
  existingSupplierNames?: readonly string[];
  /** When editing, allow keeping the same name as this supplier. */
  uniquenessIgnoreName?: string;
  defaultValues?: SupplierFormValues;
  onSubmitForm: (values: SupplierFormValues) => void | Promise<void>;
};

export function SupplierDialog({
  open,
  onOpenChange,
  mode,
  existingSupplierNames = [],
  uniquenessIgnoreName,
  defaultValues = SUPPLIER_FORM_DEFAULTS,
  onSubmitForm,
}: SupplierDialogProps) {
  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues,
    mode: "onSubmit",
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = form;

  React.useEffect(() => {
    if (!open) return;
    reset(defaultValues);
  }, [open, defaultValues, reset]);

  const onSubmit = handleSubmit(
    async (values) => {
      if (
        isSupplierNameTaken(values.name, existingSupplierNames, {
          ignoreName: uniquenessIgnoreName,
        })
      ) {
        setError("name", { message: SUPPLIER_NAME_TAKEN_MESSAGE });
        focusFirstError({ name: { message: SUPPLIER_NAME_TAKEN_MESSAGE } });
        return;
      }

      try {
        await onSubmitForm(values);
        onOpenChange(false);
      } catch {
        // Parent surfaces errors.
      }
    },
    (formErrors) => focusFirstError(formErrors)
  );

  const mobileField = register("mobileNumber");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(GLASS_IAM_DIALOG_SHELL_CLASS, "max-w-2xl")}>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "New supplier" : "Edit supplier"}
          </DialogTitle>
        </DialogHeader>
        <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
          <section className="flex flex-col gap-4">
            <SectionHeader title="Supplier" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Supplier Name"
                htmlFor="supplier-name"
                required
                description="Must be unique among suppliers you add here."
                error={errors.name?.message}
                className="min-w-0"
              >
                <Input id="supplier-name" autoComplete="organization" {...register("name")} />
              </FormField>
              <FormField
                label="GSTIN"
                htmlFor="supplier-gstin"
                error={errors.gstin?.message}
                className="min-w-0"
              >
                <Input id="supplier-gstin" {...register("gstin")} />
              </FormField>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <SectionHeader title="Contact" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Contact Name"
                htmlFor="supplier-contact-name"
                required
                error={errors.contactName?.message}
                className="min-w-0"
              >
                <Input id="supplier-contact-name" autoComplete="name" {...register("contactName")} />
              </FormField>
              <FormField
                label="Mobile Number"
                htmlFor="supplier-mobile"
                required
                error={errors.mobileNumber?.message}
                className="min-w-0"
              >
                <Input
                  id="supplier-mobile"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={10}
                  {...mobileField}
                  onChange={(event) => {
                    event.target.value = sanitizeMobileDigitsInput(event.target.value);
                    mobileField.onChange(event);
                  }}
                />
              </FormField>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <SectionHeader title="Address" />
            <FormField
              label="Address"
              htmlFor="supplier-address"
              required
              description="Used for billing and shipping."
              error={errors.address?.message}
            >
              <Textarea id="supplier-address" rows={3} {...register("address")} />
            </FormField>
          </section>

          <DialogFooter className="gap-2 sm:justify-end">
            <DialogClose
              render={<Button type="button" variant="outline" disabled={isSubmitting} />}
            >
              Cancel
            </DialogClose>
            <Button type="submit" variant="saveSubmit" disabled={isSubmitting}>
              {mode === "create" ? "Create supplier" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}