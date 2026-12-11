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

import { CatalogSkuFormFields } from "@/components/shared/catalog-sku-form-fields";
import { SectionHeader } from "@/components/layouts/page";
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
import { ItemStatusToggle } from "@/features/item/components/item-status-toggle";
import {
  ITEM_FORM_DEFAULTS,
  itemFormSchema,
  type ItemFormValues,
} from "@/features/item/model/item-form.schema";
import { focusFirstError } from "@/lib/forms/focus";
import type { CatalogSkuFormValues } from "@/lib/masters/catalog-sku-form.schema";
import { GLASS_IAM_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
import { cn } from "@/lib/utils";

export type ItemDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  defaultValues?: ItemFormValues;
  onSubmitForm: (values: ItemFormValues) => void | Promise<void>;
  createTitle?: string;
  submitCreateLabel?: string;
};

export function ItemDialog({
  open,
  onOpenChange,
  mode,
  defaultValues = ITEM_FORM_DEFAULTS,
  onSubmitForm,
  createTitle,
  submitCreateLabel,
}: ItemDialogProps) {
  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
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

  const wasOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (open && !wasOpenRef.current) {
      reset(defaultValues);
    }
    wasOpenRef.current = open;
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
            {mode === "create"
              ? (createTitle ?? "New item")
              : "Edit item"}
          </DialogTitle>
        </DialogHeader>
        <form className="flex flex-col gap-6" onSubmit={onSubmit} noValidate>
          <section className="flex flex-col gap-4">
            <SectionHeader title="Item" />
            <CatalogSkuFormFields
              idPrefix="item"
              register={register as unknown as UseFormRegister<CatalogSkuFormValues>}
              control={control as unknown as Control<CatalogSkuFormValues>}
              errors={errors as FieldErrors<CatalogSkuFormValues>}
              hideDlp
              isStockItem={isStockItem}
              requireStockItemFields
              skuNameRowEnd={
                <Controller
                  control={control}
                  name="isStockItem"
                  render={({ field }) => (
                    <Checkbox
                      id="item-is-stock-item"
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
              }
            />
            {isStockItem ? (
              <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                <FormField
                  label="DLP"
                  htmlFor="item-dlp"
                  error={errors.dlp?.message}
                  className="min-w-0"
                >
                  <Input
                    id="item-dlp"
                    inputMode="decimal"
                    className="tabular-nums"
                    {...register("dlp")}
                  />
                </FormField>
                {mode === "edit" ? (
                  <FormField label="Status" htmlFor="item-status" className="min-w-0">
                    <Controller
                      control={control}
                      name="status"
                      render={({ field }) => (
                        <ItemStatusToggle
                          id="item-status"
                          value={field.value ?? "active"}
                          onValueChange={field.onChange}
                          disabled={isSubmitting}
                        />
                      )}
                    />
                  </FormField>
                ) : null}
              </div>
            ) : mode === "edit" ? (
              <FormField label="Status" htmlFor="item-status" className="max-w-md min-w-0">
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <ItemStatusToggle
                      id="item-status"
                      value={field.value ?? "active"}
                      onValueChange={field.onChange}
                      disabled={isSubmitting}
                    />
                  )}
                />
              </FormField>
            ) : null}
          </section>

          <DialogFooter className="gap-2 sm:justify-end">
            <DialogClose
              render={<Button type="button" variant="outline" disabled={isSubmitting} />}
            >
              Cancel
            </DialogClose>
            <Button type="submit" variant="saveSubmit" disabled={isSubmitting}>
              {mode === "create"
                ? (submitCreateLabel ?? "Create item")
                : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}