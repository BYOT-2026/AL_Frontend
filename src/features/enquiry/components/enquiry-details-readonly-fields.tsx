"use client";

import * as React from "react";

import { ReferencePosSaleField } from "@/components/shared/reference-pos-sale-field";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { EnquiryPartyOption } from "@/features/enquiry/components/enquiry-party-select";
import {
  enquiryBackupExecutivesDisplayName,
  enquiryPartyDisplayName,
  enquirySalesExecutiveDisplayName,
} from "@/features/enquiry/model/enquiry-display";
import type { Enquiry } from "@/features/enquiry/model/enquiry.types";
import { displayTextOrEmDash } from "@/lib/display-field";
import { DOCUMENT_DETAILS_READONLY_INPUT_CLASS } from "@/lib/document-review-styles";
import { cn } from "@/lib/utils";

function executiveLabelFromOptions(
  executiveId: string,
  executiveOptions: readonly { value: string; label: string }[]
): string {
  if (!executiveId.trim()) return "—";
  return executiveOptions.find((row) => row.value === executiveId)?.label ?? "—";
}

function backupExecutivesLabelFromOptions(
  backupExecutiveIds: readonly string[],
  executiveOptions: readonly { value: string; label: string }[]
): string {
  const labels = backupExecutiveIds
    .map((id) => executiveOptions.find((row) => row.value === id)?.label?.trim())
    .filter((label): label is string => Boolean(label && label !== ""));
  if (labels.length === 0) return "—";
  return labels.join(", ");
}

export function EnquiryDetailsReadonlyFields({
  enquiry,
  partyOptions,
  partyValue,
  partyTypeLabel,
  mobile,
  referredBy,
  salesExecutiveId,
  backupExecutiveIds,
  isPosSale,
  executiveOptions,
  className,
}: {
  enquiry: Enquiry | null;
  partyOptions: EnquiryPartyOption[];
  partyValue: string;
  partyTypeLabel: string;
  mobile: string;
  referredBy: string;
  salesExecutiveId: string;
  backupExecutiveIds: readonly string[];
  isPosSale?: boolean;
  executiveOptions: readonly { value: string; label: string }[];
  className?: string;
}) {
  const partyFromList = partyOptions.find((row) => row.value === partyValue);
  const partyLabel = enquiry
    ? enquiryPartyDisplayName(enquiry)
    : displayTextOrEmDash(partyFromList?.label);

  const typeLabel =
    partyTypeLabel.trim() !== ""
      ? partyTypeLabel.trim()
      : enquiry?.customerId
        ? "Customer"
        : enquiry?.leadId
          ? "Lead"
          : displayTextOrEmDash(partyFromList?.typeLabel);

  const mobileLabel = displayTextOrEmDash(
    mobile.trim() !== "" ? mobile : (enquiry?.mobileNumber ?? "")
  );

  const referredByLabel = displayTextOrEmDash(
    referredBy.trim() !== "" ? referredBy : (enquiry?.referredBy ?? "")
  );

  const executiveNameById = React.useMemo(
    () => new Map(executiveOptions.map((row) => [row.value, row.label])),
    [executiveOptions]
  );

  const resolvedSalesExecutiveId =
    salesExecutiveId.trim() || enquiry?.salesExecutive?.trim() || "";

  const salesExecLabel = enquiry
    ? enquirySalesExecutiveDisplayName(
        enquiry,
        executiveNameById,
        resolvedSalesExecutiveId
      )
    : executiveLabelFromOptions(resolvedSalesExecutiveId, executiveOptions);

  const backupLabel = enquiry
    ? enquiryBackupExecutivesDisplayName(
        enquiry,
        executiveNameById,
        backupExecutiveIds
      )
    : backupExecutivesLabelFromOptions(backupExecutiveIds, executiveOptions);

  return (
    <section
      className={cn("grid min-w-0 gap-4 sm:grid-cols-2", className)}
    >
      <FormField label="Party Name" htmlFor="enquiry-party-readonly" required>
        <Input
          id="enquiry-party-readonly"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={partyLabel}
        />
      </FormField>
      <FormField label="Type" htmlFor="enquiry-type-readonly" required>
        <Input
          id="enquiry-type-readonly"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={typeLabel}
        />
      </FormField>
      <FormField label="Mobile Number" htmlFor="enquiry-mobile-readonly" required>
        <Input
          id="enquiry-mobile-readonly"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={mobileLabel}
        />
      </FormField>
      <FormField label="Referred by" htmlFor="enquiry-referred-by-readonly">
        <Input
          id="enquiry-referred-by-readonly"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={referredByLabel}
        />
      </FormField>
      <FormField
        label="Sales Executive"
        htmlFor="enquiry-sales-exec-readonly"
        required
      >
        <Input
          id="enquiry-sales-exec-readonly"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={salesExecLabel}
        />
      </FormField>
      <FormField label="Backup Executive" htmlFor="enquiry-backup-exec-readonly">
        <Input
          id="enquiry-backup-exec-readonly"
          readOnly
          tabIndex={0}
          className={DOCUMENT_DETAILS_READONLY_INPUT_CLASS}
          value={backupLabel}
        />
      </FormField>
      <ReferencePosSaleField
        id="enquiry-is-pos-sale-readonly"
        checked={isPosSale ?? enquiry?.isPosSale ?? false}
        disabled
        onCheckedChange={() => undefined}
      />
    </section>
  );
}