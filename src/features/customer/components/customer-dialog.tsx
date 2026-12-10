"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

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
import { CustomerStatusSelect } from "@/features/customer/components/customer-status-select";
import {
  CUSTOMER_FORM_DEFAULTS,
  customerFormSchema,
  type CustomerFormValues,
} from "@/features/customer/model/customer-form.schema";
import { focusFirstError } from "@/lib/forms/focus";
import { sanitizeMobileDigitsInput } from "@/lib/forms/validation";
import { GLASS_IAM_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type CustomerDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  defaultValues?: CustomerFormValues;
  onSubmitForm: (values: CustomerFormValues) => void | Promise<void>;
};

export function CustomerDialog({
  open,
  onOpenChange,
  mode,
  defaultValues = CUSTOMER_FORM_DEFAULTS,
  onSubmitForm,
}: CustomerDialogProps) {
  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues,
    mode: "onSubmit",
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

  const phoneField = register("phone");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn(GLASS_IAM_DIALOG_SHELL_CLASS, "max-w-2xl")}>
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "New customer" : "Edit customer"}
          </DialogTitle>
        </DialogHeader>
        <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
          <section className="flex flex-col gap-4">
            <SectionHeader title="Contact" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Customer Name"
                htmlFor="customer-name"
                required
                error={errors.name?.message}
                className="min-w-0"
              >
                <Input id="customer-name" autoComplete="organization" {...register("name")} />
              </FormField>
              <FormField
                label="Mobile Number"
                htmlFor="customer-phone"
                required
                error={errors.phone?.message}
                className="min-w-0"
              >
                <Input
                  id="customer-phone"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={10}
                  {...phoneField}
                  onChange={(event) => {
                    event.target.value = sanitizeMobileDigitsInput(event.target.value);
                    phoneField.onChange(event);
                  }}
                />
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Email"
                htmlFor="customer-email"
                error={errors.email?.message}
                className="min-w-0"
              >
                <Input
                  id="customer-email"
                  type="email"
                  autoComplete="email"
                  {...register("email")}
                />
              </FormField>
              <FormField
                label="GSTIN"
                htmlFor="customer-gstin"
                error={errors.gstin?.message}
                className="min-w-0"
              >
                <Input id="customer-gstin" {...register("gstin")} />
              </FormField>
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <SectionHeader title="Addresses" />
            <FormField
              label="Primary address"
              htmlFor="customer-address"
              required
              error={errors.address?.message}
            >
              <Textarea id="customer-address" rows={2} {...register("address")} />
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Billing address"
                htmlFor="customer-billing-address"
                error={errors.billingAddress?.message}
                className="min-w-0"
              >
                <Textarea
                  id="customer-billing-address"
                  rows={2}
                  {...register("billingAddress")}
                />
              </FormField>
              <FormField
                label="Shipping address"
                htmlFor="customer-shipping-address"
                error={errors.deliveryAddress?.message}
                className="min-w-0"
              >
                <Textarea
                  id="customer-shipping-address"
                  rows={2}
                  {...register("deliveryAddress")}
                />
              </FormField>
            </div>
          </section>

          {mode === "edit" ? (
            <FormField
              label="Status"
              htmlFor="customer-status"
              className="max-w-xs"
            >
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <CustomerStatusSelect
                    id="customer-status"
                    value={field.value ?? "active"}
                    onValueChange={field.onChange}
                  />
                )}
              />
            </FormField>
          ) : null}

          <DialogFooter className="gap-2 sm:justify-end">
            <DialogClose
              render={<Button type="button" variant="outline" disabled={isSubmitting} />}
            >
              Cancel
            </DialogClose>
            <Button type="submit" variant="saveSubmit" disabled={isSubmitting}>
              {mode === "create" ? "Create customer" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}