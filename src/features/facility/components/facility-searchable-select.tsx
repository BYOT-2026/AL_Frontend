"use client";

import { SearchableSelect } from "@/components/ui/searchable-select";

export type FacilitySearchableSelectProps = {
  value: string;
  onValueChange: (value: string) => void;
  options: { value: string; label: string }[];
  loading?: boolean;
  placeholder?: string;
  canCreate?: boolean;
  onCreateNew?: () => void;
  "aria-invalid"?: boolean;
};

export function FacilitySearchableSelect({
  value,
  onValueChange,
  options,
  loading = false,
  placeholder = "Select facility…",
  canCreate = false,
  onCreateNew,
  "aria-invalid": ariaInvalid,
}: FacilitySearchableSelectProps) {
  return (
    <SearchableSelect
      value={value}
      onValueChange={onValueChange}
      placeholder={loading ? "Loading…" : placeholder}
      searchPlaceholder="Search facilities…"
      options={options}
      footerAction={
        canCreate && onCreateNew
          ? { label: "+ New Facility", onSelect: onCreateNew }
          : undefined
      }
      aria-invalid={ariaInvalid}
    />
  );
}