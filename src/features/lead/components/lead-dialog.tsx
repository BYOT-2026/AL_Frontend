"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { ChevronDown, ChevronUp } from "lucide-react";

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
import { GstinFormInput } from "@/components/shared/gstin-form-input";
import { PanFormInput } from "@/components/shared/pan-form-input";
import { IndianStateSelect } from "@/components/shared/indian-state-select";
import { PartyCountrySelect } from "@/components/shared/party-country-select";
import { leadFormHasOptionalValues } from "@/features/lead/model/lead-form-helpers";
import {
  LEAD_FORM_DEFAULTS,
  leadFormSchema,
  type LeadFormValues,
} from "@/features/lead/model/lead-form.schema";
import { isRegisteredGstType } from "@/lib/forms/gst-party-form-validation";
import { focusFirstError } from "@/lib/forms/focus";
import {
  partyStateWhenCountryChanges,
} from "@/lib/geo/india";
import { sanitizeMobileDigitsInput } from "@/lib/forms/validation";
import {
  GLASS_IAM_DIALOG_FORM_FOOTER_CLASS,
  GLASS_IAM_DIALOG_FORM_SCROLL_CLASS,
  GLASS_IAM_DIALOG_SHELL_CLASS,
} from "@/lib/status-styles";
import { isActiveLeadOrMock } from "@/lib/masters/master-record-status";
import { cn } from "@/lib/utils";

export type LeadDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit" | "view";
  defaultValues?: LeadFormValues;
  onSubmitForm: (values: LeadFormValues) => void | Promise<void>;
  sourceStatus?: string | null;
  onConvertToCustomer?: () => void;
};

export function LeadDialog({
  open,
  onOpenChange,
  mode,
  defaultValues = LEAD_FORM_DEFAULTS,
  onSubmitForm,
  sourceStatus,
  onConvertToCustomer,
}: LeadDialogProps) {
  const [showOptionalFields, setShowOptionalFields] = React.useState(false);

  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues,
    mode: "onSubmit",
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    trigger,
    formState: { errors, isSubmitting },
  } = form;

  React.useEffect(() => {
    if (!open) return;
    reset(defaultValues);
    setShowOptionalFields(leadFormHasOptionalValues(defaultValues));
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
    (formErrors) => {
      if (leadFormHasOptionalFieldErrors(formErrors)) {
        setShowOptionalFields(true);
      }
      focusFirstError(formErrors);
    }
  );

  const phoneField = register("phone");
  const gstinField = register("gstin");
  const panField = register("pan");
  const gstType = useWatch({ control, name: "gstType" });
  const country = useWatch({ control, name: "country" });
  const gstRegistered = isRegisteredGstType(gstType);
  const readOnly = mode === "view";
  const showConvertToCustomer =
    mode === "edit" &&
    isActiveLeadOrMock(sourceStatus) &&
    Boolean(onConvertToCustomer);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(GLASS_IAM_DIALOG_SHELL_CLASS, "max-w-lg min-h-0")}
      >
        <DialogHeader className="shrink-0">
          <DialogTitle>
            {mode === "create"
              ? "New lead"
              : mode === "view"
                ? "View lead"
                : "Edit lead"}
          </DialogTitle>
        </DialogHeader>
        <form
          className="flex flex-col"
          onSubmit={readOnly ? (event) => event.preventDefault() : onSubmit}
          noValidate
        >
          <div className={GLASS_IAM_DIALOG_FORM_SCROLL_CLASS}>
            <div className="flex flex-col gap-5">
          <div
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
            {...(readOnly ? { inert: true } : {})}
          >
            <FormField
              label="Name"
              htmlFor="lead-name"
              required
              error={errors.name?.message}
              className="min-w-0"
            >
              <Input id="lead-name" autoComplete="name" {...register("name")} />
            </FormField>
            <FormField
              label="Mobile number"
              htmlFor="lead-phone"
              required
              error={errors.phone?.message}
              className="min-w-0"
            >
              <Input
                id="lead-phone"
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

          <div className="flex flex-col gap-4">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-fit gap-1.5"
              aria-expanded={showOptionalFields}
              onClick={() => setShowOptionalFields((current) => !current)}
            >
              {showOptionalFields ? (
                <>
                  <ChevronUp className="size-4" aria-hidden />
                  Hide additional details
                </>
              ) : (
                <>
                  <ChevronDown className="size-4" aria-hidden />
                  Add email, address, and tax details
                </>
              )}
            </Button>

            {showOptionalFields ? (
              <div
                className="flex flex-col gap-4 border-t border-border/60 pt-4"
                {...(readOnly ? { inert: true } : {})}
              >
                <FormField label="Email" htmlFor="lead-email" error={errors.email?.message}>
                  <Input
                    id="lead-email"
                    type="email"
                    autoComplete="email"
                    {...register("email")}
                  />
                </FormField>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label="GST registration"
                    htmlFor="lead-gst-type"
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
                          <SelectTrigger id="lead-gst-type" className="w-full">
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
                    htmlFor="lead-gstin"
                    required={gstRegistered}
                    error={errors.gstin?.message}
                    className="min-w-0"
                  >
                    <GstinFormInput
                      id="lead-gstin"
                      field={gstinField}
                      trigger={trigger}
                    />
                  </FormField>
                </div>
                <FormField
                  label="Address"
                  htmlFor="lead-address"
                  required={gstRegistered}
                  error={errors.address?.message}
                >
                  <Textarea id="lead-address" rows={2} {...register("address")} />
                </FormField>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label="State"
                    htmlFor="lead-state"
                    required={gstRegistered}
                    error={errors.state?.message}
                    className="min-w-0"
                  >
                    <Controller
                      control={control}
                      name="state"
                      render={({ field }) => (
                        <IndianStateSelect
                          id="lead-state"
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
                    htmlFor="lead-pincode"
                    required={gstRegistered}
                    error={errors.pincode?.message}
                    className="min-w-0"
                  >
                    <Input
                      id="lead-pincode"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      {...register("pincode")}
                    />
                  </FormField>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    label="Country"
                    htmlFor="lead-country"
                    required={gstRegistered}
                    error={errors.country?.message}
                    className="min-w-0"
                  >
                    <Controller
                      control={control}
                      name="country"
                      render={({ field }) => (
                        <PartyCountrySelect
                          id="lead-country"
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
                    htmlFor="lead-pan"
                    error={errors.pan?.message}
                    className="min-w-0"
                  >
                    <PanFormInput
                      id="lead-pan"
                      field={panField}
                      trigger={trigger}
                    />
                  </FormField>
                </div>
              </div>
            ) : null}
          </div>

            </div>
          </div>

          {readOnly ? (
            <DialogFooter className={cn(GLASS_IAM_DIALOG_FORM_FOOTER_CLASS, "gap-2")}>
              <DialogClose
                render={<Button type="button" variant="outline" />}
              >
                Close
              </DialogClose>
            </DialogFooter>
          ) : (
            <DialogFooter
              className={cn(
                GLASS_IAM_DIALOG_FORM_FOOTER_CLASS,
                "flex-col-reverse gap-2 sm:flex-row sm:justify-between"
              )}
            >
              <div className="flex sm:justify-start">
                {showConvertToCustomer ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={onConvertToCustomer}
                  >
                    Convert to customer
                  </Button>
                ) : null}
              </div>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <DialogClose
                  render={
                    <Button type="button" variant="outline" disabled={isSubmitting} />
                  }
                >
                  Back
                </DialogClose>
                <Button type="submit" variant="saveSubmit" disabled={isSubmitting}>
                  {mode === "create" ? "Create lead" : "Save changes"}
                </Button>
              </div>
            </DialogFooter>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}

function leadFormHasOptionalFieldErrors(
  errors: Record<string, { message?: string } | undefined>
): boolean {
  const optionalKeys = [
    "email",
    "address",
    "gstin",
    "state",
    "pincode",
    "country",
    "gstType",
    "pan",
  ] as const;
  return optionalKeys.some((key) => errors[key]?.message);
}