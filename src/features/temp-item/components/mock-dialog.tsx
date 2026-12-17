"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  useForm,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { ChevronDown, ChevronUp } from "lucide-react";

import {
  CatalogSkuFormFields,
  CatalogSkuNameFields,
} from "@/components/shared/catalog-sku-form-fields";
import { CatalogSkuMediaFields } from "@/components/shared/catalog-sku-media-fields";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { formatMockStatus } from "@/features/temp-item/model/format-mock-status";
import {
  TEMP_ITEM_FORM_DEFAULTS,
  tempItemFormSchema,
  type TempItemFormValues,
} from "@/features/temp-item/model/temp-item-form.schema";
import {
  tempItemFormHasAdditionalSectionFieldErrors,
  tempItemFormHasAdditionalSectionValues,
} from "@/features/temp-item/model/temp-item-form-helpers";
import { focusFirstError } from "@/lib/forms/focus";
import type { CatalogSkuFormValues } from "@/lib/masters/catalog-sku-form.schema";
import {
  GlassIamDialogScrollArea,
  glassIamDialogContentClassName,
  glassIamDialogFooterClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { isActiveLeadOrMock } from "@/lib/masters/master-record-status";
import { cn } from "@/lib/utils";

export type MockDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit" | "view";
  defaultValues?: TempItemFormValues;
  onSubmitForm: (values: TempItemFormValues) => void | Promise<void>;
  sourceStatus?: string | null;
  onConvertToItem?: () => void;
};

export function MockDialog({
  open,
  onOpenChange,
  mode,
  defaultValues = TEMP_ITEM_FORM_DEFAULTS,
  onSubmitForm,
  sourceStatus,
  onConvertToItem,
}: MockDialogProps) {
  const [showAdditionalFields, setShowAdditionalFields] = React.useState(false);

  const form = useForm<TempItemFormValues>({
    resolver: zodResolver(tempItemFormSchema),
    defaultValues,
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

  const isStockItem = watch("isStockItem");
  const readOnly = mode === "view";
  const showConvertToItem =
    mode === "edit" &&
    Boolean(onConvertToItem) &&
    isActiveLeadOrMock(sourceStatus);
  const showDlpStatusRow =
    isStockItem && (mode === "edit" || mode === "view");

  React.useEffect(() => {
    if (!open) return;
    reset(defaultValues);
    setShowAdditionalFields(
      tempItemFormHasAdditionalSectionValues(defaultValues)
    );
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
      if (tempItemFormHasAdditionalSectionFieldErrors(formErrors)) {
        setShowAdditionalFields(true);
      }
      focusFirstError(formErrors);
    }
  );

  const maintainStockCheckbox = (
    <Controller
      control={control}
      name="isStockItem"
      render={({ field }) => (
        <Checkbox
          id="mock-is-stock-item"
          checked={field.value}
          onCheckedChange={(checked) => {
            const next = checked === true;
            field.onChange(next);
            if (!next) {
              setValue("brand", "");
              setValue("skuCode", "");
              setValue("uom", "");
              setValue("itemType", "");
              setValue("dlp", "");
            }
          }}
        />
      )}
    />
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={glassIamDialogContentClassName("max-w-lg")}>
        <DialogHeader className="shrink-0">
          <DialogTitle>
            {mode === "create"
              ? "New mock item"
              : mode === "view"
                ? "View mock item"
                : "Edit mock item"}
          </DialogTitle>
        </DialogHeader>
        <form
          className="flex flex-col"
          onSubmit={readOnly ? (event) => event.preventDefault() : onSubmit}
          noValidate
        >
          <GlassIamDialogScrollArea>
            <section className="flex flex-col gap-4">
              <div {...(readOnly ? { inert: true } : {})}>
                <CatalogSkuNameFields
                  idPrefix="mock"
                  register={
                    register as unknown as UseFormRegister<CatalogSkuFormValues>
                  }
                  errors={errors as FieldErrors<CatalogSkuFormValues>}
                  skuNameRowEnd={maintainStockCheckbox}
                />
              </div>

              <div {...(readOnly ? { inert: true } : {})}>
              <CatalogSkuFormFields
                idPrefix="mock"
                variant="core"
                register={
                  register as unknown as UseFormRegister<CatalogSkuFormValues>
                }
                control={control as unknown as Control<CatalogSkuFormValues>}
                errors={errors as FieldErrors<CatalogSkuFormValues>}
                isStockItem={isStockItem}
                includeSkuName={false}
              />

              {showDlpStatusRow ? (
                <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                  <FormField
                    label="DLP"
                    htmlFor="mock-dlp"
                    error={errors.dlp?.message}
                    className="min-w-0"
                  >
                    <Input
                      id="mock-dlp"
                      inputMode="decimal"
                      className="tabular-nums"
                      {...register("dlp")}
                    />
                  </FormField>
                  <FormField label="Status" htmlFor="mock-status-display" className="min-w-0">
                    <div
                      id="mock-status-display"
                      className="border-input bg-muted/30 text-foreground flex h-8 w-full items-center rounded-lg border px-2.5 text-sm"
                      aria-readonly="true"
                    >
                      {formatMockStatus(sourceStatus ?? null)}
                    </div>
                  </FormField>
                </div>
              ) : null}
              </div>

              <div className="flex flex-col gap-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit gap-1.5"
                  aria-expanded={showAdditionalFields}
                  onClick={() => setShowAdditionalFields((current) => !current)}
                >
                  {showAdditionalFields ? (
                    <>
                      <ChevronUp className="size-4" aria-hidden />
                      Hide additional details
                    </>
                  ) : (
                    <>
                      <ChevronDown className="size-4" aria-hidden />
                      Add brand, tax, image, and description
                    </>
                  )}
                </Button>

                {showAdditionalFields ? (
                  <div
                    className="flex flex-col gap-4 border-t border-border/60 pt-4"
                    {...(readOnly ? { inert: true } : {})}
                  >
                    <CatalogSkuFormFields
                      idPrefix="mock"
                      variant="optional"
                      register={
                        register as unknown as UseFormRegister<CatalogSkuFormValues>
                      }
                      control={control as unknown as Control<CatalogSkuFormValues>}
                      errors={errors as FieldErrors<CatalogSkuFormValues>}
                      isStockItem={isStockItem}
                      hideDlp
                    />
                    <CatalogSkuMediaFields
                      idPrefix="mock"
                      readOnly={readOnly}
                      register={
                        register as unknown as UseFormRegister<CatalogSkuFormValues>
                      }
                      control={control as unknown as Control<CatalogSkuFormValues>}
                      errors={errors as FieldErrors<CatalogSkuFormValues>}
                    />
                  </div>
                ) : null}
              </div>
            </section>
          </GlassIamDialogScrollArea>

          {readOnly ? (
            <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
              <DialogClose
                render={<Button type="button" variant="outline" />}
              >
                Close
              </DialogClose>
            </DialogFooter>
          ) : (
            <>
              {showConvertToItem ? (
                <div className="border-border shrink-0 border-t px-4 py-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    disabled={isSubmitting}
                    onClick={onConvertToItem}
                  >
                    Convert to item
                  </Button>
                </div>
              ) : null}
              <DialogFooter
                className={glassIamDialogFooterClassName(
                  "flex-col-reverse gap-2 sm:flex-row sm:justify-end"
                )}
              >
                <DialogClose
                  render={
                    <Button type="button" variant="outline" disabled={isSubmitting} />
                  }
                >
                  Back
                </DialogClose>
                <Button type="submit" variant="saveSubmit" disabled={isSubmitting}>
                  {mode === "create" ? "Create mock" : "Save changes"}
                </Button>
              </DialogFooter>
            </>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}