"use client";

import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import {
  DEFAULT_ADJUSTMENT_TAG_VALUES,
  formatAdjustmentTagForDisplay,
  isReductionAdjustmentTag,
  mergeGeneralAdjustmentTagOptions,
  mergeReductionAdjustmentTagOptions,
  normalizeAdjustmentTagWireValue,
} from "@/lib/settings/adjustment-tag-setting";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

const ADJUSTMENT_TAG_COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Select tag",
  loadingPlaceholder: "Loading tags…",
  searchPlaceholder: "Search tags…",
  emptyText: "No matching tags.",
  noOptionsText: "No tags yet.",
  createFooterLabel: "+ New tag",
  createDialogTitle: "New adjustment tag",
  createFieldLabel: "Tag name",
  createSubmitLabel: "Add tag",
  createErrorTitle: "Could not add adjustment tag",
  valueExistsMessage: "This adjustment tag already exists",
  valueRequiredMessage: "Enter a tag name",
};

export type AdjustmentTagSelectContext = "reduction" | "general";

export function AdjustmentTagSelect({
  id,
  value,
  onValueChange,
  tagContext,
  "aria-invalid": ariaInvalid,
  allowDeselect = true,
}: {
  id?: string;
  value: string | null;
  onValueChange: (value: string | null) => void;
  tagContext: AdjustmentTagSelectContext;
  "aria-invalid"?: boolean;
  allowDeselect?: boolean;
}) {
  const wireValue = value?.trim() ? value : "";
  const reductionMode = tagContext === "reduction";

  return (
    <SettingDropdownSelect
      type={DROPDOWN_SETTING_TYPE.adjustmentTag}
      copy={ADJUSTMENT_TAG_COPY}
      id={id}
      value={wireValue}
      onValueChange={(next) =>
        onValueChange(
          next.trim() !== "" ? normalizeAdjustmentTagWireValue(next) : null
        )
      }
      aria-invalid={ariaInvalid}
      allowDeselect={allowDeselect}
      allowCreate={!reductionMode}
      caseInsensitiveValues
      additionalKnownValues={
        reductionMode ? DEFAULT_ADJUSTMENT_TAG_VALUES : []
      }
      mergeOptionValues={(knownValues, current) =>
        reductionMode ?
          mergeReductionAdjustmentTagOptions()
        : mergeGeneralAdjustmentTagOptions(knownValues, current)
      }
      formatOptionLabel={formatAdjustmentTagForDisplay}
      normalizeSelectedValue={normalizeAdjustmentTagWireValue}
    />
  );
}

export function adjustmentTagAllowedForContext(
  tag: string | null | undefined,
  tagContext: AdjustmentTagSelectContext
): boolean {
  const trimmed = tag?.trim() ?? "";
  if (trimmed === "") return true;
  const reduction = isReductionAdjustmentTag(trimmed);
  return tagContext === "reduction" ? reduction : !reduction;
}