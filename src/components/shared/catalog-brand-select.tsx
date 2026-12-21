"use client";

import {
  SettingDropdownSelect,
  type SettingDropdownSelectCopy,
} from "@/components/shared/setting-dropdown-select";
import {
  brandNameToWire,
  formatBrandForDisplay,
  mergeBrandNamesUnique,
  resolveCanonicalBrandName,
} from "@/lib/masters/brand/brand-name";
import { DROPDOWN_SETTING_TYPE } from "@/lib/settings/dropdown-setting-types";

const BRAND_COPY: SettingDropdownSelectCopy = {
  selectPlaceholder: "Select a brand",
  loadingPlaceholder: "Loading brands…",
  searchPlaceholder: "Search brands…",
  emptyText: "No matching brands.",
  noOptionsText: "No brands yet.",
  createFooterLabel: "+ New Brand",
  createDialogTitle: "New brand",
  createFieldLabel: "Brand name",
  createSubmitLabel: "Add brand",
  createErrorTitle: "Could not add brand",
  valueExistsMessage: "A brand with this name already exists",
  valueRequiredMessage: "Enter a brand name",
};

/** Brand field — active `GET /api/v1/settings?type=brand` values. */
export function CatalogBrandSelect({
  id,
  value,
  onValueChange,
  "aria-invalid": ariaInvalid,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  "aria-invalid"?: boolean;
}) {
  return (
    <SettingDropdownSelect
      type={DROPDOWN_SETTING_TYPE.brand}
      copy={BRAND_COPY}
      id={id}
      value={value}
      onValueChange={onValueChange}
      aria-invalid={ariaInvalid}
      valueMaxLength={100}
      caseInsensitiveValues
      resolveCanonicalValue={(known, current) => resolveCanonicalBrandName(known, current) ?? null}
      mergeOptionValues={(known, current) =>
        mergeBrandNamesUnique(known, [], current)
      }
      formatOptionLabel={formatBrandForDisplay}
      normalizeSelectedValue={(next) => brandNameToWire(next) ?? next}
    />
  );
}