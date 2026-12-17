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
import { FacilityKindSelect } from "@/features/facility/components/facility-kind-select";
import {
  FACILITY_FORM_DEFAULTS,
  facilityFormSchema,
  type FacilityFormValues,
} from "@/features/facility/model/facility-form.schema";
import { focusFirstError } from "@/lib/forms/focus";
import { sanitizeMobileDigitsInput } from "@/lib/forms/validation";
import {
  GlassIamDialogScrollArea,
  glassIamDialogContentClassName,
  glassIamDialogFooterClassName,
} from "@/components/shared/glass-iam-dialog-layout";

export type FacilityDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  defaultValues?: FacilityFormValues;
  onSubmitForm: (values: FacilityFormValues) => void | Promise<void>;
};

export function FacilityDialog({
  open,
  onOpenChange,
  mode,
  defaultValues = FACILITY_FORM_DEFAULTS,
  onSubmitForm,
}: FacilityDialogProps) {
  const form = useForm<FacilityFormValues>({
    resolver: zodResolver(facilityFormSchema),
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
      <DialogContent className={glassIamDialogContentClassName("max-w-2xl")}>
        <DialogHeader className="shrink-0">
          <DialogTitle>
            {mode === "create" ? "New facility" : "Edit facility"}
          </DialogTitle>
        </DialogHeader>
        <form className="flex min-h-0 flex-col" onSubmit={onSubmit} noValidate>
          <GlassIamDialogScrollArea>
          <section className="flex flex-col gap-4">
            <SectionHeader title="Facility" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Name"
                htmlFor="facility-name"
                required
                error={errors.name?.message}
                className="min-w-0"
              >
                <Input id="facility-name" autoComplete="organization" {...register("name")} />
              </FormField>
              <FormField
                label="Kind"
                htmlFor="facility-kind"
                required
                error={errors.kind?.message}
                className="min-w-0"
              >
                <Controller
                  control={control}
                  name="kind"
                  render={({ field }) => (
                    <FacilityKindSelect
                      id="facility-kind"
                      value={field.value}
                      onValueChange={field.onChange}
                      aria-invalid={Boolean(errors.kind) || undefined}
                    />
                  )}
                />
              </FormField>
            </div>
            <FormField
              label="Phone"
              htmlFor="facility-phone"
              error={errors.phone?.message}
            >
              <Input
                id="facility-phone"
                autoComplete="tel"
                name={phoneField.name}
                ref={phoneField.ref}
                onBlur={phoneField.onBlur}
                onChange={(event) => {
                  event.target.value = sanitizeMobileDigitsInput(event.target.value);
                  phoneField.onChange(event);
                }}
              />
            </FormField>
            <FormField
              label="Address"
              htmlFor="facility-address"
              error={errors.address?.message}
            >
              <Textarea
                id="facility-address"
                rows={3}
                className="min-h-20 resize-y"
                {...register("address")}
              />
            </FormField>
          </section>
          </GlassIamDialogScrollArea>

          <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
            <DialogClose
              render={<Button type="button" variant="outline" />}
              disabled={isSubmitting}
            >
              Back
            </DialogClose>
            <Button type="submit" variant="saveSubmit" disabled={isSubmitting}>
              {isSubmitting
                ? mode === "create"
                  ? "Creating…"
                  : "Saving…"
                : mode === "create"
                  ? "Create facility"
                  : "Save facility"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}