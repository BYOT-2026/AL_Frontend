"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  SearchableSelect,
  type SearchableGroup,
} from "@/components/ui/searchable-select";
import { cn } from "@/lib/utils";

export type EnquiryPartyOption = {
  value: string;
  label: string;
  mobile: string;
  typeLabel: "Customer" | "Lead";
};

export function EnquiryPartySelect({
  value,
  onValueChange,
  options,
  loading = false,
  onPartyChange,
  onEditParty,
  editDisabled = false,
  disabled = false,
  onNewLead,
  onNewCustomer,
  "aria-invalid": ariaInvalid,
}: {
  value: string;
  onValueChange: (value: string) => void;
  options: EnquiryPartyOption[];
  loading?: boolean;
  onPartyChange?: (party: EnquiryPartyOption | null) => void;
  onEditParty?: () => void;
  editDisabled?: boolean;
  disabled?: boolean;
  onNewLead?: () => void;
  onNewCustomer?: () => void;
  "aria-invalid"?: boolean;
}) {
  const partyGroups = React.useMemo((): SearchableGroup[] => {
    const toSelectOption = (row: EnquiryPartyOption) => ({
      value: row.value,
      label: row.label,
    });
    const customers = options
      .filter((row) => row.typeLabel === "Customer")
      .sort((a, b) => a.label.localeCompare(b.label))
      .map(toSelectOption);
    const leads = options
      .filter((row) => row.typeLabel === "Lead")
      .sort((a, b) => a.label.localeCompare(b.label))
      .map(toSelectOption);
    return [
      { label: "Customers", options: customers },
      { label: "Leads", options: leads },
    ];
  }, [options]);

  const canEditParty = Boolean(onEditParty) && value.trim() !== "" && !editDisabled;

  return (
    <div className={cn("flex w-full items-center gap-2")}>
      <SearchableSelect
        disabled={disabled}
        value={value}
        onValueChange={(next) => {
          onValueChange(next);
          const party = options.find((row) => row.value === next) ?? null;
          onPartyChange?.(party);
        }}
        placeholder={loading ? "Loading…" : "Select customer or lead"}
        searchPlaceholder="Search customers and leads…"
        emptyText="No matching parties."
        groups={partyGroups}
        footerAction={
          onNewCustomer
            ? {
                label: "+ New Customer",
                onSelect: onNewCustomer,
              }
            : onNewLead
              ? {
                  label: "+ New Lead",
                  onSelect: onNewLead,
                }
              : undefined
        }
        aria-invalid={ariaInvalid}
        className="min-w-0 flex-1"
      />
      {onEditParty ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0"
          disabled={!canEditParty}
          onClick={onEditParty}
        >
          Edit
        </Button>
      ) : null}
    </div>
  );
}