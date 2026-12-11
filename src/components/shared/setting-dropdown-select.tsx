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
import type { DropdownSettingType } from "@/lib/settings/dropdown-setting-types";
import { createSettingValueSchema } from "@/lib/settings/setting-value";
import { GLASS_IAM_DIALOG_SHELL_CLASS } from "@/lib/status-styles";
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
};

function valueExistsInList(
  knownValues: readonly string[],
  candidate: string,
  caseInsensitive: boolean
): boolean {
  const trimmed = candidate.trim();
  if (!trimmed) return false;
  if (!caseInsensitive) {
    return knownValues.some((entry) => entry.trim() === trimmed);
  }
  const lower = trimmed.toLowerCase();
  return knownValues.some((entry) => entry.trim().toLowerCase() === lower);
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
  maxLength: number
) {
  return z.object({
    name: createSettingValueSchema(maxLength).refine(
      (value) => !valueExistsInList(knownValues, value, caseInsensitive),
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
  formatOptionLabel = (entry) => entry,
  normalizeSelectedValue = (entry) => entry,
  additionalKnownValues = EMPTY_KNOWN_VALUES,
}: SettingDropdownSelectProps) {
  const queryClient = useQueryClient();
  const settingsQuery = useSettingDropdownOptions(type);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [isCreating, setIsCreating] = React.useState(false);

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
      label: formatOptionLabel(entry),
    }));
  }, [formatOptionLabel, knownValues, mergeOptionValues, value]);

  const newValueSchema = React.useMemo(
    () =>
      createNewValueSchema(
        knownValues,
        {
          required: copy.valueRequiredMessage,
          duplicate: copy.valueExistsMessage,
        },
        caseInsensitiveValues,
        valueMaxLength
      ),
    [
      knownValues,
      copy.valueExistsMessage,
      copy.valueRequiredMessage,
      caseInsensitiveValues,
      valueMaxLength,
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
    if (valueExistsInList(knownValues, nextValue, caseInsensitiveValues)) {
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

  const footerAction =
    allowCreate ?
      {
        label: copy.createFooterLabel,
        onSelect: () => setCreateOpen(true),
      }
    : undefined;

  return (
    <>
      <SearchableSelect
        id={id}
        className="w-full"
        value={value}
        onValueChange={onValueChange}
        options={options}
        placeholder={
          settingsQuery.isLoading && options.length === 0
            ? copy.loadingPlaceholder
            : copy.selectPlaceholder
        }
        searchPlaceholder={copy.searchPlaceholder}
        emptyText={copy.emptyText}
        noOptionsText={copy.noOptionsText}
        aria-invalid={ariaInvalid}
        allowDeselect={allowDeselect}
        footerAction={footerAction}
      />

      {allowCreate ? (
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className={cn(GLASS_IAM_DIALOG_SHELL_CLASS, "max-w-sm")}>
            <DialogHeader>
              <DialogTitle>{copy.createDialogTitle}</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4">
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
                  onKeyDown={onCreateKeyDown}
                  {...newValueForm.register("name")}
                />
              </FormField>
              <DialogFooter className="gap-2 sm:justify-end">
                <DialogClose
                  render={<Button type="button" variant="outline" disabled={isCreating} />}
                >
                  Cancel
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