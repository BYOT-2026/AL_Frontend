"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";

import { GstinFormInput } from "@/components/shared/gstin-form-input";
import { PanFormInput } from "@/components/shared/pan-form-input";
import { IndianStateSelect } from "@/components/shared/indian-state-select";
import { PartyCountrySelect } from "@/components/shared/party-country-select";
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SupplierStatusToggle } from "@/features/supplier/components/supplier-status-toggle";
import {
  SUPPLIER_FORM_DEFAULTS,
  supplierFormSchema,
  type SupplierFormValues,
} from "@/features/supplier/model/supplier-form.schema";
import {
  isSupplierNameTaken,
  SUPPLIER_NAME_TAKEN_MESSAGE,
} from "@/features/supplier/model/supplier-name-uniqueness";
import { isRegisteredGstType } from "@/lib/forms/gst-party-form-validation";
import {
  partyStateWhenCountryChanges,
} from "@/lib/geo/india";
import { focusFirstError } from "@/lib/forms/focus";
import { sanitizeMobileDigitsInput } from "@/lib/forms/validation";
import {
  GLASS_IAM_DIALOG_FORM_FOOTER_CLASS,
  GLASS_IAM_DIALOG_FORM_SCROLL_CLASS,
  GLASS_IAM_DIALOG_SHELL_CLASS,
} from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type SupplierDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  existingSupplierNames?: readonly string[];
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
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    getValues,
    trigger,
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
        focusFirstError({ name: { type: "manual", message: SUPPLIER_NAME_TAKEN_MESSAGE } });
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

  const phoneField = register("phone");
  const gstinField = register("gstin");
  const panField = register("pan");
  const gstType = useWatch({ control, name: "gstType" });
  const country = useWatch({ control, name: "country" });
  const gstRegistered = isRegisteredGstType(gstType);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(GLASS_IAM_DIALOG_SHELL_CLASS, "max-w-2xl min-h-0")}
      >
        <DialogHeader className="shrink-0">
          <DialogTitle>
            {mode === "create" ? "New supplier" : "Edit supplier"}
          </DialogTitle>
        </DialogHeader>
        <form className="flex flex-col" onSubmit={onSubmit} noValidate>
          <div className={GLASS_IAM_DIALOG_FORM_SCROLL_CLASS}>
            <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-4">
            <SectionHeader title="Supplier" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Supplier Name"
                htmlFor="supplier-name"
                required
                error={errors.name?.message}
                className="min-w-0"
              >
                <Input id="supplier-name" autoComplete="organization" {...register("name")} />
              </FormField>
              <FormField
                label="Mobile Number"
                htmlFor="supplier-phone"
                required
                error={errors.phone?.message}
                className="min-w-0"
              >
                <Input
                  id="supplier-phone"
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
                htmlFor="supplier-email"
                error={errors.email?.message}
                className={cn("min-w-0", mode === "create" && "sm:col-span-2")}
              >
                <Input
                  id="supplier-email"
                  type="email"
                  autoComplete="email"
                  {...register("email")}
                />
              </FormField>
              {mode === "edit" ? (
                <FormField
                  label="Status"
                  htmlFor="supplier-status"
                  className="min-w-0"
                >
                  <Controller
                    control={control}
                    name="status"
                    render={({ field }) => (
                      <SupplierStatusToggle
                        id="supplier-status"
                        value={field.value ?? "active"}
                        onValueChange={field.onChange}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                </FormField>
              ) : null}
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <SectionHeader title="Address & tax" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="GST registration"
                htmlFor="supplier-gst-type"
                required
                error={errors.gstType?.message}
                className="min-w-0"
              >
                <Controller
                  control={control}
                  name="gstType"
                  render={({ field }) => (
                    <Select
                      value={field.value || null}
                      onValueChange={(next) => field.onChange(next ?? "")}
                    >
                      <SelectTrigger id="supplier-gst-type" className="w-full">
                        <SelectValue placeholder="Not set">
                          {field.value === "regular"
                            ? "Registered (GSTIN)"
                            : field.value === "unregistered"
                              ? "Unregistered"
                              : null}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent align="start" side="bottom" sideOffset={4}>
                        <SelectGroup>
                          <SelectItem value="regular">Registered (GSTIN)</SelectItem>
                          <SelectItem value="unregistered">Unregistered</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
              <FormField
                label="GSTIN"
                htmlFor="supplier-gstin"
                required={gstRegistered}
                error={errors.gstin?.message}
                className="min-w-0"
              >
                <GstinFormInput
                  id="supplier-gstin"
                  field={gstinField}
                  trigger={trigger}
                />
              </FormField>
            </div>
            <FormField
              label="Address"
              htmlFor="supplier-address"
              required={gstRegistered}
              error={errors.address?.message}
            >
              <Textarea id="supplier-address" rows={2} {...register("address")} />
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="State"
                htmlFor="supplier-state"
                required={gstRegistered}
                error={errors.state?.message}
                className="min-w-0"
              >
                <Controller
                  control={control}
                  name="state"
                  render={({ field }) => (
                    <IndianStateSelect
                      id="supplier-state"
                      country={country ?? ""}
                      value={field.value ?? ""}
                      onValueChange={field.onChange}
                      aria-invalid={Boolean(errors.state)}
                    />
                  )}
                />
              </FormField>
              <FormField
                label="Pincode"
                htmlFor="supplier-pincode"
                required={gstRegistered}
                error={errors.pincode?.message}
                className="min-w-0"
              >
                <Input
                  id="supplier-pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  {...register("pincode")}
                />
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Country"
                htmlFor="supplier-country"
                required={gstRegistered}
                error={errors.country?.message}
                className="min-w-0"
              >
                <Controller
                  control={control}
                  name="country"
                  render={({ field }) => (
                    <PartyCountrySelect
                      id="supplier-country"
                      value={field.value ?? ""}
                      onValueChange={(next) => {
                        field.onChange(next);
                        setValue(
                          "state",
                          partyStateWhenCountryChanges(next, getValues("state")),
                          { shouldValidate: false }
                        );
                      }}
                    />
                  )}
                />
              </FormField>
              <FormField
                label="PAN"
                htmlFor="supplier-pan"
                error={errors.pan?.message}
                className="min-w-0"
              >
                <PanFormInput
                  id="supplier-pan"
                  field={panField}
                  trigger={trigger}
                />
              </FormField>
            </div>
          </section>
            </div>
          </div>

          <DialogFooter className={cn(GLASS_IAM_DIALOG_FORM_FOOTER_CLASS, "gap-2")}>
            <DialogClose
              render={<Button type="button" variant="outline" disabled={isSubmitting} />}
            >
              Back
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