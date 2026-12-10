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
import { focusFirstError } from "@/lib/forms/focus";
import { GLASS_IAM_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type SupplierDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  defaultValues?: SupplierFormValues;
  onSubmitForm: (values: SupplierFormValues) => void | Promise<void>;
};

export function SupplierDialog({
  open,
  onOpenChange,
  mode,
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
    formState: { errors, isSubmitting },
  } = form;

  React.useEffect(() => {
    if (!open) return;
    reset(defaultValues);
  }, [open, defaultValues, reset]);

  const onSubmit = handleSubmit(
    async (values) => {
      try {
        await onSubmitForm(values);
        onOpenChange(false);
      } catch {
        // Parent surfaces API errors.
      }
    },
    (formErrors) => focusFirstError(formErrors)
  );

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
            <SectionHeader title="Supplier details" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Name"
                htmlFor="supplier-name"
                required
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
                label="Contact"
                htmlFor="supplier-contact"
                error={errors.contact?.message}
                className="min-w-0"
              >
                <Input id="supplier-contact" {...register("contact")} />
              </FormField>
              <FormField
                label="Address"
                htmlFor="supplier-address"
                error={errors.address?.message}
                className="min-w-0"
              >
                <Textarea id="supplier-address" rows={2} {...register("address")} />
              </FormField>
            </div>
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