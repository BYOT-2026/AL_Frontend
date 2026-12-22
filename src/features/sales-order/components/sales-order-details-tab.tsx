"use client";

import * as React from "react";
import { ReferencePosSaleField } from "@/components/shared/reference-pos-sale-field";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SearchableMultiSelect } from "@/components/ui/searchable-multi-select";
import {
  SearchableSelect,
  type SearchableOption,
} from "@/components/ui/searchable-select";
import {
  EnquiryPartySelect,
  type EnquiryPartyOption,
} from "@/features/enquiry/components/enquiry-party-select";
import type { SalesOrderHeaderValues } from "@/features/sales-order/model/sales-order-header";
import type { SalesOrderDetail } from "@/features/sales-order/model/sales-order.types";
import { DOCUMENT_DETAILS_READONLY_INPUT_CLASS } from "@/lib/document-review-styles";
import { sanitizeMobileDigitsInput } from "@/lib/forms/validation";
import { cn } from "@/lib/utils";

function displayOrDash(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? "—" : trimmed;
}

export type SalesOrderDetailsTabProps = {
  mode: "editable" | "readonly";
  detail?: SalesOrderDetail | null;
  header: SalesOrderHeaderValues;
  onHeaderChange?: (patch: Partial<SalesOrderHeaderValues>) => void;
  partyOptions: EnquiryPartyOption[];
  partyOptionsLoading?: boolean;
  executiveOptions: SearchableOption[];
  executivesLoading?: boolean;
  partyName?: string | null;
  salesExecutiveName?: string | null;
  backupExecutiveLabel?: string | null;
  customersOnlyParty?: boolean;
  customerLocked?: boolean;
  onNewCustomer?: () => void;
  onEditParty?: () => void;
  className?: string;
};

export function SalesOrderDetailsTab({
  mode,
  detail = null,
  header,
  onHeaderChange,
  partyOptions,
  partyOptionsLoading = false,
  executiveOptions,
  executivesLoading = false,
  partyName,
  salesExecutiveName,
  backupExecutiveLabel,
  customersOnlyParty = false,
  customerLocked = false,
  onNewCustomer,
  onEditParty,
  className,
}: SalesOrderDetailsTabProps) {
  const backupExecutiveOptions = React.useMemo(
    () =>
      executiveOptions.filter(
        (option) => option.value !== header.salesExecutiveId
      ),
    [executiveOptions, header.salesExecutiveId]
  );

  if (mode === "readonly") {
    const partyType = detail?.customerId ? "Customer" : "—";
    return (
      <section
        className={cn("grid w-full min-w-0 gap-4 sm:grid-cols-2", className)}
      >
        <p className="text-muted-foreground col-span-full text-sm">
          Details are saved on this sales order.
        </p>
        <FormField label="Party Name" htmlFor="sales-order-party" required>
          <div className="flex w-full items-center gap-2">
            <Input
              id="sales-order-party"
              readOnly
              tabIndex={0}
              className={cn(
                DOCUMENT_DETAILS_READONLY_INPUT_CLASS,
                "min-w-0 flex-1"
              )}
              value={displayOrDash(partyName)}
            />
            {onEditParty ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 shrink-0"
                onClick={onEditParty}
              >
                Edit
              </Button>
            ) : null}
          </div>
        </FormField>
        <FormField label="Type" htmlFor="sales-order-party-type" required>
          <Input
            id="sales-order-party-type"
            readOnly
            tabIndex={0}
            className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
            value={partyType}
          />
        </FormField>
        <FormField label="Mobile Number" htmlFor="sales-order-mobile" required>
          <Input
            id="sales-order-mobile"
            readOnly
            tabIndex={0}
            className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
            value={displayOrDash(detail?.mobileNumber)}
          />
        </FormField>
        <FormField label="Referred by" htmlFor="sales-order-referred-by">
          <Input
            id="sales-order-referred-by"
            readOnly
            tabIndex={0}
            className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
            value={displayOrDash(detail?.referredBy)}
          />
        </FormField>
        <FormField
          label="Sales Executive"
          htmlFor="sales-order-sales-exec"
          required
        >
          <Input
            id="sales-order-sales-exec"
            readOnly
            tabIndex={0}
            className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
            value={displayOrDash(salesExecutiveName)}
          />
        </FormField>
        <FormField label="Backup Executive" htmlFor="sales-order-backup-exec">
          <Input
            id="sales-order-backup-exec"
            readOnly
            tabIndex={0}
            className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
            value={displayOrDash(backupExecutiveLabel)}
          />
        </FormField>
        <ReferencePosSaleField
          id="sales-order-is-pos-sale-readonly"
          checked={detail?.isPosSale ?? false}
          disabled
          onCheckedChange={() => undefined}
        />
        {detail?.status === "canceled" ? (
          <FormField
            label="Cancel reason"
            htmlFor="sales-order-cancel-reason"
            className="sm:col-span-2"
          >
            <Input
              id="sales-order-cancel-reason"
              readOnly
              tabIndex={0}
              className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
              value={displayOrDash(detail.cancelReason)}
            />
          </FormField>
        ) : null}
      </section>
    );
  }

  return (
    <section
      className={cn("grid w-full min-w-0 gap-4 sm:grid-cols-2", className)}
    >
      <p className="text-muted-foreground col-span-full text-sm">
        {detail
          ? customerLocked
            ? "Customer is fixed after confirmation. Other approved details can be edited."
            : "Update the customer and sales details."
          : "Choose a customer for this sales order. A new reference is assigned on save."}
      </p>
      <FormField label="Party Name" htmlFor="sales-order-party" required>
        {customerLocked ? (
          <div className="flex w-full items-center gap-2">
            <Input
              id="sales-order-party"
              readOnly
              className={cn(
                DOCUMENT_DETAILS_READONLY_INPUT_CLASS,
                "min-w-0 flex-1"
              )}
              value={displayOrDash(partyName)}
            />
            {onEditParty ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 shrink-0"
                onClick={onEditParty}
              >
                Edit
              </Button>
            ) : null}
          </div>
        ) : (
          <EnquiryPartySelect
            value={header.partyValue}
            onValueChange={(value) => onHeaderChange?.({ partyValue: value })}
            options={partyOptions}
            loading={partyOptionsLoading}
            customersOnly={customersOnlyParty}
            onNewCustomer={onNewCustomer}
            onEditParty={onEditParty}
            onPartyChange={(party) => {
              onHeaderChange?.({
                mobile: party?.mobile ?? "",
                partyTypeLabel: party?.typeLabel ?? "Customer",
              });
            }}
          />
        )}
      </FormField>
      <FormField label="Type" htmlFor="sales-order-party-type" required>
        <Input
          id="sales-order-party-type"
          readOnly
          className="bg-muted/40 h-8"
          value={customersOnlyParty ? "Customer" : header.partyTypeLabel}
          placeholder="Customer"
        />
      </FormField>
      <FormField label="Mobile Number" htmlFor="sales-order-mobile" required>
        <Input
          id="sales-order-mobile"
          inputMode="numeric"
          autoComplete="tel"
          className="h-8"
          value={header.mobile}
          placeholder="Auto-populated from party"
          onChange={(event) => {
            onHeaderChange?.({
              mobile: sanitizeMobileDigitsInput(event.target.value),
            });
          }}
        />
      </FormField>
      <FormField label="Referred by" htmlFor="sales-order-referred-by">
        <Input
          id="sales-order-referred-by"
          className="h-8"
          value={header.referredBy}
          placeholder="Name or source of referral"
          onChange={(event) =>
            onHeaderChange?.({ referredBy: event.target.value })
          }
        />
      </FormField>
      <FormField
        label="Sales Executive"
        htmlFor="sales-order-sales-exec"
        required
      >
        <SearchableSelect
          id="sales-order-sales-exec"
          value={header.salesExecutiveId}
          onValueChange={(next) => {
            onHeaderChange?.({
              salesExecutiveId: next,
              backupExecutiveIds: header.backupExecutiveIds.filter(
                (id) => id !== next
              ),
            });
          }}
          placeholder={executivesLoading ? "Loading…" : "Select executive"}
          searchPlaceholder="Search users…"
          options={executiveOptions}
        />
      </FormField>
      <FormField label="Backup Executive" htmlFor="sales-order-backup-exec">
        <SearchableMultiSelect
          id="sales-order-backup-exec"
          value={header.backupExecutiveIds}
          onValueChange={(next) =>
            onHeaderChange?.({ backupExecutiveIds: next })
          }
          placeholder={
            executivesLoading ? "Loading…" : "Select backup executives"
          }
          searchPlaceholder="Search users…"
          options={backupExecutiveOptions}
        />
      </FormField>
      <ReferencePosSaleField
        id="sales-order-is-pos-sale"
        checked={header.isPosSale}
        onCheckedChange={(isPosSale) => onHeaderChange?.({ isPosSale })}
      />
    </section>
  );
}
