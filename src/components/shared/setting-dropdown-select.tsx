"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";

import { SearchableSelect } from "@/components/ui/searchable-select";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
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
import { createSetting } from "@/features/settings/api/create-setting";
import {
  settingDropdownQueryKey,
  useSettingDropdownOptions,
} from "@/features/settings/hooks/use-setting-dropdown-options";
import { userFacingApiMessage } from "@/lib/api/user-facing-error";
import { createQueryKey } from "@/lib/query/query-keys";
import {
  DROPDOWN_SETTING_TYPE,
  type DropdownSettingType,
} from "@/lib/settings/dropdown-setting-types";
import { formatGstRateSelectLabel } from "@/lib/masters/format-gst-rate";
import { sanitizeGstRateSettingInput } from "@/lib/settings/gst-rate-setting-value";
import { settingValueInputSchemaForType } from "@/lib/settings/setting-value";
import { normalizeSettingValueKey } from "@/lib/settings/setting-value-uniqueness";
import {
  GlassIamDialogScrollArea,
  glassIamDialogContentClassName,
  glassIamDialogFooterClassName,
} from "@/components/shared/glass-iam-dialog-layout";
import { cn } from "@/lib/utils";

export type SettingDropdownSelectCopy = {
  selectPlaceholder: string;
  loadingPlaceholder: string;
  searchPlaceholder: string;
  emptyText: string;
  noOptionsText: string;
  createFooterLabel: string;
  createDialogTitle: string;
  createFieldLabel: string;
  createSubmitLabel: string;
  createErrorTitle: string;
  valueExistsMessage: string;
  valueRequiredMessage: string;
};

type SettingDropdownSelectProps = {
  type: DropdownSettingType;
  copy: SettingDropdownSelectCopy;
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  "aria-invalid"?: boolean;
  allowDeselect?: boolean;
  allowCreate?: boolean;
  valueMaxLength?: number;
  /** When true, duplicate check and option merge ignore case (brand). */
  caseInsensitiveValues?: boolean;
  resolveCanonicalValue?: (
    knownValues: readonly string[],
    current: string
  ) => string | null;
  mergeOptionValues?: (
    knownValues: readonly string[],
    current: string
  ) => readonly string[];
  formatOptionLabel?: (value: string) => string;
  /** After inline create — store wire value (e.g. brand lowercase). */
  normalizeSelectedValue?: (value: string) => string;
  /** Treated as existing values for duplicates and loading state (e.g. default tags). */
  additionalKnownValues?: readonly string[];
  /** Override zod schema for inline create (e.g. GST digits only). */
  createValueSchema?: z.ZodType<string, string>;
  /** Canonical key for duplicate checks (defaults to trim / case-insensitive trim). */
  duplicateValueKey?: (value: string) => string;
  disabled?: boolean;
  /** Combobox: type in the field to filter. Popover: open list and search inside. */
  variant?: "popover" | "combobox";
  /** Combobox closed-field / filter label (value may still be the full stored string). */
  comboboxItemToStringLabel?: (value: string) => string;
  renderComboboxItem?: (value: string) => React.ReactNode;
  comboboxContentClassName?: string;
  comboboxListClassName?: string;
  comboboxItemClassName?: string;
};

function valueExistsInList(
  knownValues: readonly string[],
  candidate: string,
  caseInsensitive: boolean,
  valueKey: (value: string) => string
): boolean {
  const key = valueKey(candidate);
  if (!key) return false;
  return knownValues.some((entry) => valueKey(entry) === key);
}

function defaultMergeOptions(
  knownValues: readonly string[],
  current: string
): readonly string[] {
  const trimmed = current.trim();
  if (!trimmed) return knownValues;
  if (knownValues.includes(trimmed)) return knownValues;
  return [...knownValues, trimmed];
}

function createNewValueSchema(
  knownValues: readonly string[],
  messages: { required: string; duplicate: string },
  caseInsensitive: boolean,
  maxLength: number,
  baseSchema: z.ZodType<string, string>,
  valueKey: (value: string) => string
) {
  return z.object({
    name: baseSchema.refine(
      (value) =>
        !valueExistsInList(knownValues, value, caseInsensitive, valueKey),
      messages.duplicate
    ),
  });
}

type NewValueFormValues = z.infer<ReturnType<typeof createNewValueSchema>>;

const EMPTY_KNOWN_VALUES: readonly string[] = [];

/** Select backed by active settings for a dropdown `type`. */
export function SettingDropdownSelect({
  type,
  copy,
  id,
  value,
  onValueChange,
  "aria-invalid": ariaInvalid,
  allowDeselect = false,
  allowCreate = true,
  valueMaxLength = 100,
  caseInsensitiveValues = false,
  resolveCanonicalValue,
  mergeOptionValues = defaultMergeOptions,
  formatOptionLabel,
  normalizeSelectedValue = (entry) => entry,
  additionalKnownValues = EMPTY_KNOWN_VALUES,
  createValueSchema,
  duplicateValueKey,
  disabled = false,
  variant = "popover",
  comboboxItemToStringLabel,
  renderComboboxItem,
  comboboxContentClassName,
  comboboxListClassName,
  comboboxItemClassName,
}: SettingDropdownSelectProps) {
  const queryClient = useQueryClient();
  const settingsQuery = useSettingDropdownOptions(type);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [isCreating, setIsCreating] = React.useState(false);
  const [comboboxOpen, setComboboxOpen] = React.useState(false);

  const openCreateDialog = React.useCallback(() => {
    setComboboxOpen(false);
    setCreateOpen(true);
  }, []);

  const resolveOptionLabel = React.useCallback(
    (entry: string) => {
      if (type === DROPDOWN_SETTING_TYPE.gstRate) {
        return formatGstRateSelectLabel(entry);
      }
      return formatOptionLabel ? formatOptionLabel(entry) : entry;
    },
    [formatOptionLabel, type]
  );

  const knownValues = React.useMemo(() => {
    const fromApi = settingsQuery.data ?? EMPTY_KNOWN_VALUES;
    if (additionalKnownValues.length === 0) return fromApi;
    const seen = new Set(
      fromApi.map((entry) =>
        caseInsensitiveValues ? entry.trim().toLowerCase() : entry.trim()
      )
    );
    const merged = [...fromApi];
    for (const entry of additionalKnownValues) {
      const trimmed = entry.trim();
      if (!trimmed) continue;
      const key = caseInsensitiveValues ? trimmed.toLowerCase() : trimmed;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(trimmed);
    }
    return merged;
  }, [additionalKnownValues, caseInsensitiveValues, settingsQuery.data]);

  const options = React.useMemo(() => {
    const merged = mergeOptionValues(knownValues, value);
    return merged.map((entry) => ({
      value: entry,
      label: resolveOptionLabel(entry),
    }));
  }, [knownValues, mergeOptionValues, resolveOptionLabel, value]);

  const valueKey = React.useCallback(
    (entry: string) => {
      if (duplicateValueKey) return duplicateValueKey(entry);
      const trimmed = entry.trim();
      if (!trimmed) return "";
      return caseInsensitiveValues ? trimmed.toLowerCase() : trimmed;
    },
    [caseInsensitiveValues, duplicateValueKey]
  );

  const baseCreateSchema = React.useMemo(
    () =>
      createValueSchema ??
      settingValueInputSchemaForType(type, valueMaxLength),
    [createValueSchema, type, valueMaxLength]
  );

  const newValueSchema = React.useMemo(
    () =>
      createNewValueSchema(
        knownValues,
        {
          required: copy.valueRequiredMessage,
          duplicate: copy.valueExistsMessage,
        },
        caseInsensitiveValues,
        valueMaxLength,
        baseCreateSchema,
        valueKey
      ),
    [
      knownValues,
      copy.valueExistsMessage,
      copy.valueRequiredMessage,
      caseInsensitiveValues,
      valueMaxLength,
      baseCreateSchema,
      valueKey,
    ]
  );

  const newValueForm = useForm<NewValueFormValues>({
    resolver: zodResolver(newValueSchema),
    defaultValues: { name: "" },
    mode: "onSubmit",
  });

  React.useEffect(() => {
    newValueForm.clearErrors();
  }, [newValueSchema, newValueForm.clearErrors]);

  React.useEffect(() => {
    if (!resolveCanonicalValue) return;
    const canonical = resolveCanonicalValue(knownValues, value);
    if (canonical && canonical !== value) {
      onValueChange(canonical);
    }
  }, [knownValues, value, onValueChange, resolveCanonicalValue]);

  React.useEffect(() => {
    if (!createOpen) return;
    newValueForm.reset({ name: "" });
  }, [createOpen, newValueForm]);

  const applyNewValue = newValueForm.handleSubmit(async (values) => {
    const nextValue = values.name.trim();
    if (valueExistsInList(knownValues, nextValue, caseInsensitiveValues, valueKey)) {
      return;
    }
    setIsCreating(true);
    try {
      await createSetting({
        type,
        value: nextValue,
        status: "active",
      });
      await queryClient.invalidateQueries({
        queryKey: createQueryKey("settings"),
      });
      await queryClient.invalidateQueries({
        queryKey: settingDropdownQueryKey(type),
      });
      onValueChange(normalizeSelectedValue(nextValue));
      setCreateOpen(false);
    } catch (error) {
      toast.error(copy.createErrorTitle, {
        description: userFacingApiMessage(error),
      });
    } finally {
      setIsCreating(false);
    }
  });

  const onCreateClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    void applyNewValue();
  };

  const onCreateKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    event.stopPropagation();
    void applyNewValue();
  };

  const createNameField = newValueForm.register("name");
  const onCreateNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (type === DROPDOWN_SETTING_TYPE.gstRate) {
      event.target.value = sanitizeGstRateSettingInput(event.target.value);
    }
    void createNameField.onChange(event);
  };

  const footerAction =
    allowCreate && !disabled ?
      {
        label: copy.createFooterLabel,
        onSelect: openCreateDialog,
      }
    : undefined;

  const selectPlaceholder =
    settingsQuery.isLoading && options.length === 0
      ? copy.loadingPlaceholder
      : copy.selectPlaceholder;

  const comboboxItems = React.useMemo(
    () => options.map((option) => option.value),
    [options]
  );

  return (
    <>
      {variant === "combobox" ? (
        <Combobox
          items={comboboxItems}
          open={comboboxOpen}
          onOpenChange={setComboboxOpen}
          value={value.trim() ? value : null}
          onValueChange={(next) => onValueChange(next ?? "")}
          disabled={disabled}
          itemToStringLabel={comboboxItemToStringLabel}
        >
          <ComboboxInput
            id={id}
            placeholder={selectPlaceholder}
            disabled={disabled}
            aria-invalid={ariaInvalid}
            className="border-border/60 !bg-background/35 h-8 w-full"
          />
          <ComboboxContent
            className={cn(
              "surface-portal border-border/60 shadow-xl",
              comboboxContentClassName
            )}
          >
            <ComboboxEmpty>{copy.emptyText}</ComboboxEmpty>
            <ComboboxList className={comboboxListClassName}>
              {(item) => (
                <ComboboxItem
                  key={item}
                  value={item}
                  className={cn("items-start", comboboxItemClassName)}
                >
                  {renderComboboxItem
                    ? renderComboboxItem(item)
                    : resolveOptionLabel(item)}
                </ComboboxItem>
              )}
            </ComboboxList>
            {footerAction ? (
              <div className="border-border/60 border-t p-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    footerAction.onSelect();
                  }}
                  className="text-primary hover:text-primary h-8 w-full justify-start gap-1.5 px-2 text-sm font-medium"
                >
                  {copy.createFooterLabel}
                </Button>
              </div>
            ) : null}
          </ComboboxContent>
        </Combobox>
      ) : (
        <SearchableSelect
          id={id}
          className="w-full"
          value={value}
          onValueChange={onValueChange}
          disabled={disabled}
          options={options}
          placeholder={selectPlaceholder}
          searchPlaceholder={copy.searchPlaceholder}
          emptyText={copy.emptyText}
          noOptionsText={copy.noOptionsText}
          aria-invalid={ariaInvalid}
          allowDeselect={allowDeselect}
          footerAction={footerAction}
        />
      )}

      {allowCreate ? (
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className={glassIamDialogContentClassName("max-w-sm")}>
            <DialogHeader className="shrink-0">
              <DialogTitle>{copy.createDialogTitle}</DialogTitle>
            </DialogHeader>
            <div className="flex min-h-0 flex-col">
              <GlassIamDialogScrollArea className="flex flex-col gap-4">
              <FormField
                label={copy.createFieldLabel}
                htmlFor={`new-setting-${type}-value`}
                required
                error={newValueForm.formState.errors.name?.message}
              >
                <Input
                  id={`new-setting-${type}-value`}
                  autoFocus
                  maxLength={valueMaxLength}
                  inputMode={
                    type === DROPDOWN_SETTING_TYPE.gstRate ? "numeric" : undefined
                  }
                  onKeyDown={onCreateKeyDown}
                  name={createNameField.name}
                  ref={createNameField.ref}
                  onBlur={createNameField.onBlur}
                  onChange={onCreateNameChange}
                />
              </FormField>
              </GlassIamDialogScrollArea>
              <DialogFooter className={glassIamDialogFooterClassName("gap-2")}>
                <DialogClose
                  render={<Button type="button" variant="outline" disabled={isCreating} />}
                >
                  Back
                </DialogClose>
                <Button
                  type="button"
                  variant="saveSubmit"
                  disabled={isCreating}
                  onClick={onCreateClick}
                >
                  {copy.createSubmitLabel}
                </Button>
              </DialogFooter>
            </div>
          </DialogContent>
        </Dialog>
      ) : null}
    </>
  );
}