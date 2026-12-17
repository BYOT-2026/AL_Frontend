"use client";

import * as React from "react";
import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { Controller, useWatch } from "react-hook-form";

import { CatalogBrandSelect } from "@/components/shared/catalog-brand-select";
import { CatalogGstApplicabilitySelect } from "@/components/shared/catalog-gst-applicability-select";
import { CatalogTaxabilityTypeSelect } from "@/components/shared/catalog-taxability-type-select";
import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";
import { settingValueInputSchemaForType } from "@/lib/settings/setting-value";
import { normalizeSettingValueKey } from "@/lib/settings/setting-value-uniqueness";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CatalogSkuFormValues } from "@/lib/masters/catalog-sku-form.schema";
import { CATALOG_SKU_CODE_MAX_LENGTH } from "@/lib/masters/catalog-sku-form.schema";

export type CatalogSkuFormFieldsVariant = "full" | "core" | "optional";

type CatalogSkuFormFieldsProps = {
  idPrefix: string;
  register: UseFormRegister<CatalogSkuFormValues>;
  control: Control<CatalogSkuFormValues>;
  errors: FieldErrors<CatalogSkuFormValues>;
  /** When true, DLP is rendered outside (e.g. beside item-only fields). */
  hideDlp?: boolean;
  /** Second column on the SKU name row (e.g. item “Maintain stock”). */
  skuNameRowEnd?: React.ReactNode;
  /** When false, hide UOM, goods type, brand, and part number (services). */
  isStockItem?: boolean;
  /** Item master: when stock is maintained, catalog + HSN + GST rate are required. */
  requireStockItemFields?: boolean;
  /** `core` / `optional` split the form (e.g. mocks dialog); default `full`. */
  variant?: CatalogSkuFormFieldsVariant;
  /** When false, use `CatalogSkuNameFields` outside this block (e.g. after tax / optional fields). */
  includeSkuName?: boolean;
};

type CatalogSkuNameFieldsProps = {
  idPrefix: string;
  register: UseFormRegister<CatalogSkuFormValues>;
  errors: FieldErrors<CatalogSkuFormValues>;
  skuNameRowEnd?: React.ReactNode;
};

export function CatalogSkuNameFields({
  idPrefix,
  register,
  errors,
  skuNameRowEnd,
}: CatalogSkuNameFieldsProps) {
  return (
    <div
      className={
        skuNameRowEnd
          ? "grid grid-cols-1 items-start gap-4 sm:grid-cols-2"
          : "grid grid-cols-1"
      }
    >
      <FormField
        label="SKU name"
        htmlFor={`${idPrefix}-sku-name`}
        required
        error={errors.skuName?.message}
        className="min-w-0"
      >
        <Input id={`${idPrefix}-sku-name`} {...register("skuName")} />
      </FormField>
      {skuNameRowEnd ? (
        <FormField
          label="Maintain stock"
          htmlFor={`${idPrefix}-is-stock-item`}
          className="min-w-0"
        >
          <div className="flex h-8 items-center">{skuNameRowEnd}</div>
        </FormField>
      ) : null}
    </div>
  );
}

const UNITS_COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Select units",
  loadingPlaceholder: "Loading units…",
  searchPlaceholder: "Search units…",
  emptyText: "No matching units.",
  noOptionsText: "No units yet.",
  createFooterLabel: "+ New Unit",
  createDialogTitle: "New unit",
  createFieldLabel: "Unit",
  createSubmitLabel: "Add unit",
  createErrorTitle: "Could not add unit",
  valueExistsMessage: "This unit already exists",
  valueRequiredMessage: "Enter a unit",
};

const GST_RATE_COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Select GST rate",
  loadingPlaceholder: "Loading GST rates…",
  searchPlaceholder: "Search GST rates…",
  emptyText: "No matching rates.",
  noOptionsText: "No GST rates yet.",
  createFooterLabel: "+ New GST Rate",
  createDialogTitle: "New GST rate",
  createFieldLabel: "GST rate",
  createSubmitLabel: "Add rate",
  createErrorTitle: "Could not add GST rate",
  valueExistsMessage: "This GST rate already exists",
  valueRequiredMessage: "Enter a GST rate",
};

export function CatalogSkuFormFields({
  idPrefix,
  register,
  control,
  errors,
  hideDlp = false,
  skuNameRowEnd,
  isStockItem = true,
  requireStockItemFields = false,
  variant = "full",
  includeSkuName = true,
}: CatalogSkuFormFieldsProps) {
  const stockCatalogRequired = isStockItem && requireStockItemFields;
  const itemTaxFieldsRequired = requireStockItemFields;
  const showCore = variant === "full" || variant === "core";
  const showOptional = variant === "full" || variant === "optional";
  const showBrandPartInCore = variant === "full" && isStockItem;
  const showBrandPartInOptional = variant !== "full" && isStockItem;
  const skuCodeValue = useWatch({ control, name: "skuCode" }) ?? "";
  const skuCodeCharCount = skuCodeValue.length;

  const brandPartFields = (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <FormField
        label="Brand"
        htmlFor={`${idPrefix}-brand`}
        required={stockCatalogRequired}
        error={errors.brand?.message}
        className="min-w-0"
      >
        <Controller
          control={control}
          name="brand"
          render={({ field }) => (
            <CatalogBrandSelect
              id={`${idPrefix}-brand`}
              value={field.value ?? ""}
              onValueChange={field.onChange}
              aria-invalid={Boolean(errors.brand)}
            />
          )}
        />
      </FormField>
      <FormField
        label="Part number"
        htmlFor={`${idPrefix}-sku-code`}
        required={stockCatalogRequired}
        error={errors.skuCode?.message}
        className="min-w-0"
      >
        <Input
          id={`${idPrefix}-sku-code`}
          maxLength={CATALOG_SKU_CODE_MAX_LENGTH}
          aria-describedby={`${idPrefix}-sku-code-count`}
          {...register("skuCode")}
        />
        <p
          id={`${idPrefix}-sku-code-count`}
          className="text-muted-foreground mt-1 text-xs tabular-nums"
          aria-live="polite"
        >
          {skuCodeCharCount} / {CATALOG_SKU_CODE_MAX_LENGTH} characters
        </p>
      </FormField>
    </div>
  );

  return (
    <>
      {showCore ? (
        <div className="flex flex-col gap-4">
      {includeSkuName ? (
        <CatalogSkuNameFields
          idPrefix={idPrefix}
          register={register}
          errors={errors}
          skuNameRowEnd={skuNameRowEnd}
        />
      ) : null}
      {isStockItem ? (
        <>
          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <FormField
              label="Units"
              htmlFor={`${idPrefix}-uom`}
              required={isStockItem}
              error={errors.uom?.message}
              className="min-w-0"
            >
              <Controller
                control={control}
                name="uom"
                render={({ field }) => (
                  <SettingDropdownSelect
                    type={DROPDOWN_SETTING_TYPE.units}
                    copy={UNITS_COPY}
                    id={`${idPrefix}-uom`}
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                    aria-invalid={Boolean(errors.uom)}
                    valueMaxLength={20}
                  />
                )}
              />
            </FormField>
            <FormField
              label="Goods type"
              htmlFor={`${idPrefix}-item-type`}
              required={isStockItem}
              error={errors.itemType?.message}
              className="min-w-0"
            >
              <Controller
                control={control}
                name="itemType"
                render={({ field }) => (
                  <Select
                    value={field.value || null}
                    onValueChange={(next) => field.onChange(next ?? "")}
                  >
                    <SelectTrigger
                      id={`${idPrefix}-item-type`}
                      className="h-8 w-full"
                    >
                      <SelectValue placeholder="Not set">
                        {field.value === "product"
                          ? "Product"
                          : field.value === "accessory"
                            ? "Accessory"
                            : null}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent align="start" side="bottom" sideOffset={4}>
                      <SelectGroup>
                        <SelectItem value="product">Product</SelectItem>
                        <SelectItem value="accessory">Accessory</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>
          {showBrandPartInCore ? brandPartFields : null}
        </>
      ) : null}
        </div>
      ) : null}
      {showOptional ? (
        <div className="flex flex-col gap-4">
      {showBrandPartInOptional ? brandPartFields : null}
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <FormField
          label="HSN"
          htmlFor={`${idPrefix}-hsn`}
          required={itemTaxFieldsRequired}
          error={errors.hsn?.message}
          className="min-w-0"
        >
          <Input id={`${idPrefix}-hsn`} {...register("hsn")} />
        </FormField>
        <FormField
          label="GST applicability"
          htmlFor={`${idPrefix}-gst-applicability`}
          required={itemTaxFieldsRequired}
          error={errors.gstApplicability?.message}
          className="min-w-0"
        >
          <Controller
            control={control}
            name="gstApplicability"
            render={({ field }) => (
              <CatalogGstApplicabilitySelect
                id={`${idPrefix}-gst-applicability`}
                value={field.value ?? ""}
                onValueChange={field.onChange}
                aria-invalid={Boolean(errors.gstApplicability)}
              />
            )}
          />
        </FormField>
      </div>
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
        <FormField
          label="Taxability type"
          htmlFor={`${idPrefix}-taxability-type`}
          required={itemTaxFieldsRequired}
          error={errors.taxabilityType?.message}
          className="min-w-0"
        >
          <Controller
            control={control}
            name="taxabilityType"
            render={({ field }) => (
              <CatalogTaxabilityTypeSelect
                id={`${idPrefix}-taxability-type`}
                value={field.value ?? ""}
                onValueChange={field.onChange}
                aria-invalid={Boolean(errors.taxabilityType)}
              />
            )}
          />
        </FormField>
        <FormField
          label="GST rate"
          htmlFor={`${idPrefix}-gst-rate`}
          required={itemTaxFieldsRequired}
          error={errors.gstRate?.message}
          className="min-w-0"
        >
          <Controller
            control={control}
            name="gstRate"
            render={({ field }) => (
              <SettingDropdownSelect
                type={DROPDOWN_SETTING_TYPE.gstRate}
                copy={GST_RATE_COPY}
                id={`${idPrefix}-gst-rate`}
                value={field.value ?? ""}
                onValueChange={field.onChange}
                aria-invalid={Boolean(errors.gstRate)}
                allowDeselect
                valueMaxLength={20}
                createValueSchema={settingValueInputSchemaForType(
                  DROPDOWN_SETTING_TYPE.gstRate,
                  20
                )}
                duplicateValueKey={(value) =>
                  normalizeSettingValueKey(DROPDOWN_SETTING_TYPE.gstRate, value)
                }
              />
            )}
          />
        </FormField>
      </div>
      {hideDlp || !isStockItem ? null : (
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
          <FormField
            label="DLP"
            htmlFor={`${idPrefix}-dlp`}
            error={errors.dlp?.message}
            className="min-w-0"
          >
            <Input
              id={`${idPrefix}-dlp`}
              inputMode="decimal"
              className="tabular-nums"
              {...register("dlp")}
            />
          </FormField>
        </div>
      )}
        </div>
      ) : null}
    </>
  );
}