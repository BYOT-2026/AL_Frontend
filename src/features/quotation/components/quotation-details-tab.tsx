"use client";

import * as React from "react";
import Link from "next/link";

import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { SearchableMultiSelect } from "@/components/ui/searchable-multi-select";
import {
  SearchableSelect,
  type SearchableOption,
} from "@/components/ui/searchable-select";
import { ReferencePosSaleField } from "@/components/shared/reference-pos-sale-field";
import { sanitizeMobileDigitsInput } from "@/lib/forms/validation";
import { Button, buttonVariants } from "@/components/ui/button";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";
import {
  EnquiryPartySelect,
  type EnquiryPartyOption,
} from "@/features/enquiry/components/enquiry-party-select";
import {
  enquiryBackupExecutivesDisplayName,
  enquirySalesExecutiveDisplayName,
} from "@/features/enquiry/model/enquiry-display";
import { resolveQuotationPartyDisplayName } from "@/features/quotation/model/quotation-party-display";
import type { QuotationHeaderFormValues } from "@/features/quotation/model/quotation-header.schema";
import type { QuotationDetailModel } from "@/features/quotation/model/quotation.types";
import {
  CRM_ENQUIRIES_ROUTE,
  crmEnquiryDetailRoute,
} from "@/lib/routes/master-routes";
import { DOCUMENT_DETAILS_READONLY_INPUT_CLASS } from "@/lib/document-review-styles";
import { cn } from "@/lib/utils";

export type QuotationDetailsTabProps = {
  mode: "editable" | "readonly";
  /** When readonly, party came from enquiry submit. */
  fromEnquiry?: boolean;
  detail?: QuotationDetailModel | null;
  enquiry?: Enquiry | null;
  enquiryLoading?: boolean;
  header: QuotationHeaderFormValues;
  onHeaderChange: (patch: Partial<QuotationHeaderFormValues>) => void;
  partyOptions: EnquiryPartyOption[];
  partyOptionsLoading?: boolean;
  executiveOptions: SearchableOption[];
  executivesLoading?: boolean;
  salesExecutiveNameById?: ReadonlyMap<string, string>;
  draftEditable?: boolean;
  partyError?: string;
  highlightLeadConversion?: boolean;
  mobileError?: string;
  salesExecutiveError?: string;
  backupExecutiveError?: string;
  referredByError?: string;
  onNewLead?: () => void;
  onEditParty?: () => void;
  /** Saved quotation draft — adjusts helper copy in editable mode. */
  hasSavedQuotation?: boolean;
  className?: string;
};

function quotationPartyTypeLabel(
  detail: QuotationDetailModel | null | undefined,
  enquiry: Enquiry | null | undefined,
  header: QuotationHeaderFormValues
): string {
  if (enquiry?.customerId) return "Customer";
  if (enquiry?.leadId) return "Lead";
  if (detail?.customerId) return "Customer";
  if (detail?.leadId) return "Lead";
  const fromHeader = header.partyTypeLabel.trim();
  return fromHeader !== "" ? fromHeader : "—";
}

function quotationMobile(
  detail: QuotationDetailModel | null | undefined,
  enquiry: Enquiry | null | undefined,
  header: QuotationHeaderFormValues
): string {
  const fromHeader = header.mobile.trim();
  if (fromHeader) return fromHeader;
  const fromDetail = detail?.mobileNumber?.trim() ?? "";
  if (fromDetail) return fromDetail;
  const fromEnquiry = enquiry?.mobileNumber?.trim() ?? "";
  return fromEnquiry === "" ? "—" : fromEnquiry;
}

function quotationReferredBy(
  enquiry: Enquiry | null | undefined,
  header: QuotationHeaderFormValues
): string {
  const fromHeader = header.referredBy?.trim() ?? "";
  if (fromHeader) return fromHeader;
  const fromEnquiry = enquiry?.referredBy?.trim() ?? "";
  return fromEnquiry === "" ? "—" : fromEnquiry;
}

function quotationPosSale(
  detail: QuotationDetailModel | null | undefined,
  enquiry: Enquiry | null | undefined,
  header: QuotationHeaderFormValues
): boolean {
  if (detail?.isPosSale != null) return detail.isPosSale;
  if (enquiry?.isPosSale != null) return enquiry.isPosSale;
  return Boolean(header.isPosSale);
}

function ReadonlyQuotationDetailsFields({
  detail,
  enquiry,
  header,
  partyOptions,
  salesExecutiveNameById,
  fromEnquiry,
  enquiryLoading,
  onEditParty,
  className,
}: {
  detail: QuotationDetailModel | null | undefined;
  enquiry: Enquiry | null | undefined;
  header: QuotationHeaderFormValues;
  partyOptions: EnquiryPartyOption[];
  salesExecutiveNameById?: ReadonlyMap<string, string>;
  fromEnquiry: boolean;
  enquiryLoading: boolean;
  onEditParty?: () => void;
  className?: string;
}) {
  if (fromEnquiry && enquiryLoading) {
    return (
      <section
        className={cn("min-w-0 w-full", className)}
      >
        <p className="text-muted-foreground text-sm">Loading enquiry details…</p>
      </section>
    );
  }

  const salesExecutiveId =
    detail?.salesExecutiveId ?? enquiry?.salesExecutive ?? header.salesExecutiveId;

  const enquiryEditHref =
    fromEnquiry && (detail?.enquiryId ?? enquiry?.id)
      ? crmEnquiryDetailRoute(detail?.enquiryId ?? enquiry!.id)
      : null;

  const backupLabel = fromEnquiry
    ? enquiry
      ? enquiryBackupExecutivesDisplayName(enquiry)
      : "—"
    : header.backupExecutiveIds[0] && salesExecutiveNameById
      ? (salesExecutiveNameById.get(header.backupExecutiveIds[0]) ?? "—")
      : "—";

  const salesExecLabel = fromEnquiry
    ? enquiry
      ? enquirySalesExecutiveDisplayName(
          enquiry,
          salesExecutiveNameById,
          salesExecutiveId
        )
      : salesExecutiveId && salesExecutiveNameById
        ? (salesExecutiveNameById.get(salesExecutiveId) ?? "—")
        : "—"
    : salesExecutiveId && salesExecutiveNameById
      ? (salesExecutiveNameById.get(salesExecutiveId) ?? "—")
      : "—";

  return (
    <section
      className={cn("grid min-w-0 w-full gap-4 sm:grid-cols-2", className)}
    >
      <p className="text-muted-foreground col-span-full text-sm">
        {fromEnquiry ? (
          <>
            This quotation was created from an enquiry. Party and executives are
            read-only here.
            {enquiryEditHref ? (
              <>
                {" "}
                <Link
                  href={enquiryEditHref}
                  className="text-foreground font-medium underline-offset-4 hover:underline"
                >
                  Open source enquiry
                </Link>
                .
              </>
            ) : null}
          </>
        ) : (
          "Party and executives are set for this quotation reference."
        )}
      </p>
      <FormField label="Party Name" htmlFor="quotation-party" required>
        <div className="flex w-full items-center gap-2">
          <Input
            id="quotation-party"
            readOnly
            tabIndex={0}
            className={cn(
              DOCUMENT_DETAILS_READONLY_INPUT_CLASS,
              "min-w-0 flex-1"
            )}
            value={resolveQuotationPartyDisplayName({
              detail,
              enquiry,
              header,
              partyOptions,
            })}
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
      <FormField label="Type" htmlFor="quotation-party-type" required>
        <Input
          id="quotation-party-type"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={quotationPartyTypeLabel(detail, enquiry, header)}
          placeholder="Auto-populated from party"
        />
      </FormField>
      <FormField label="Mobile Number" htmlFor="quotation-mobile" required>
        <Input
          id="quotation-mobile"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={quotationMobile(detail, enquiry, header)}
        />
      </FormField>
      <FormField label="Referred by" htmlFor="quotation-referred-by">
        <Input
          id="quotation-referred-by"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={quotationReferredBy(enquiry, header)}
        />
      </FormField>
      <FormField label="Sales Executive" htmlFor="quotation-sales-exec" required>
        <Input
          id="quotation-sales-exec"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={salesExecLabel}
        />
      </FormField>
      <FormField label="Backup Executive" htmlFor="quotation-backup-exec">
        <Input
          id="quotation-backup-exec"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={backupLabel}
        />
      </FormField>
      <ReferencePosSaleField
        id="quotation-is-pos-sale-readonly"
        checked={quotationPosSale(detail, enquiry, header)}
        disabled
        onCheckedChange={() => undefined}
      />
    </section>
  );
}

export function QuotationDetailsTab({
  mode,
  fromEnquiry = false,
  detail = null,
  enquiry = null,
  enquiryLoading = false,
  header,
  onHeaderChange,
  partyOptions,
  partyOptionsLoading = false,
  executiveOptions,
  executivesLoading = false,
  salesExecutiveNameById,
  draftEditable = true,
  partyError,
  highlightLeadConversion = false,
  mobileError,
  salesExecutiveError,
  backupExecutiveError,
  referredByError,
  onNewLead,
  onEditParty,
  hasSavedQuotation = false,
  className,
}: QuotationDetailsTabProps) {
  const backupExecutiveOptions = React.useMemo(
    () =>
      executiveOptions.filter(
        (option) => option.value !== header.salesExecutiveId
      ),
    [executiveOptions, header.salesExecutiveId]
  );

  if (mode === "readonly") {
    return (
      <ReadonlyQuotationDetailsFields
        detail={detail}
        enquiry={enquiry}
        header={header}
        partyOptions={partyOptions}
        salesExecutiveNameById={salesExecutiveNameById}
        fromEnquiry={fromEnquiry}
        enquiryLoading={enquiryLoading}
        onEditParty={onEditParty}
        className={className}
      />
    );
  }

  const editable = draftEditable;
  const partySelectEditable = editable && !fromEnquiry;

  return (
    <section
      className={cn("grid min-w-0 w-full gap-4 sm:grid-cols-2", className)}
    >
      <p className="text-muted-foreground col-span-full text-sm">
        {hasSavedQuotation
          ? fromEnquiry
            ? "Party stays tied to the enquiry. Use Edit on the party to convert a lead to a customer, or update mobile, executives, and referred by, then save."
            : "Update party, mobile, executives, or referred by on this draft, then save."
          : fromEnquiry
            ? "Party stays tied to the enquiry. Use Edit on the party to convert a lead to a customer when needed."
            : "Starting the sales cycle from quotation assigns a new reference on save. Party and executives apply until you save the first time."}
      </p>
      <FormField
        label="Party Name"
        htmlFor="quotation-party"
        required
        error={
          partyError ??
          (highlightLeadConversion
            ? "Convert this lead to a customer before submitting."
            : undefined)
        }
      >
        <EnquiryPartySelect
          value={header.partyValue}
          onValueChange={(value) => onHeaderChange({ partyValue: value })}
          options={partyOptions}
          loading={partyOptionsLoading}
          disabled={!partySelectEditable}
          aria-invalid={Boolean(partyError) || highlightLeadConversion}
          onNewLead={partySelectEditable ? onNewLead : undefined}
          onEditParty={onEditParty}
          editDisabled={!editable}
          onPartyChange={(party) => {
            onHeaderChange({
              mobile: party?.mobile ?? "",
              partyTypeLabel: party?.typeLabel ?? "",
            });
          }}
        />
      </FormField>

      <FormField label="Type" htmlFor="quotation-party-type" required>
        <Input
          id="quotation-party-type"
          readOnly
          className="h-8 bg-muted/40"
          value={header.partyTypeLabel}
          placeholder="Auto-populated from party"
        />
      </FormField>

      <FormField
        label="Mobile Number"
        htmlFor="quotation-mobile"
        required
        error={mobileError}
      >
        <Input
          id="quotation-mobile"
          inputMode="numeric"
          autoComplete="tel"
          className="h-8"
          value={header.mobile}
          disabled={!editable}
          placeholder="Auto-populated from party"
          aria-invalid={Boolean(mobileError)}
          onChange={(event) => {
            onHeaderChange({
              mobile: sanitizeMobileDigitsInput(event.target.value),
            });
          }}
        />
      </FormField>

      <FormField
        label="Referred by"
        htmlFor="quotation-referred-by"
        error={referredByError}
      >
        <Input
          id="quotation-referred-by"
          className="h-8"
          value={header.referredBy ?? ""}
          disabled={!editable}
          placeholder="Name or source of referral"
          aria-invalid={Boolean(referredByError)}
          onChange={(event) =>
            onHeaderChange({ referredBy: event.target.value })
          }
        />
      </FormField>

      <FormField
        label="Sales Executive"
        htmlFor="quotation-sales-exec"
        required
        error={salesExecutiveError}
      >
        <SearchableSelect
          id="quotation-sales-exec"
          value={header.salesExecutiveId}
          onValueChange={(next) => {
            onHeaderChange({
              salesExecutiveId: next,
              backupExecutiveIds: header.backupExecutiveIds.filter(
                (id) => id !== next
              ),
            });
          }}
          disabled={!editable}
          placeholder={executivesLoading ? "Loading…" : "Select executive"}
          searchPlaceholder="Search users…"
          options={executiveOptions}
          aria-invalid={Boolean(salesExecutiveError)}
        />
      </FormField>

      <FormField
        label="Backup Executive"
        htmlFor="quotation-backup-exec"
        error={backupExecutiveError}
      >
        <SearchableMultiSelect
          id="quotation-backup-exec"
          value={header.backupExecutiveIds}
          onValueChange={(next) =>
            onHeaderChange({
              backupExecutiveIds: next,
            })
          }
          disabled={!editable}
          placeholder={
            executivesLoading ? "Loading…" : "Select backup executives"
          }
          searchPlaceholder="Search users…"
          options={backupExecutiveOptions}
          aria-invalid={Boolean(backupExecutiveError)}
        />
      </FormField>

      <ReferencePosSaleField
        id="quotation-is-pos-sale"
        checked={header.isPosSale ?? false}
        disabled={!editable}
        onCheckedChange={(isPosSale) => onHeaderChange({ isPosSale })}
      />
    </section>
  );
}

export function QuotationDetailsGoToEnquiriesLink({
  className,
}: {
  className?: string;
}) {
  return (
    <Link
      href={CRM_ENQUIRIES_ROUTE}
      className={cn(buttonVariants({ variant: "outline", size: "sm" }), className)}
    >
      Go to enquiries
    </Link>
  );
}