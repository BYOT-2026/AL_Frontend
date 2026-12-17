import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import type { QuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import {
  quotationGstBreakdownGateMessage,
  type QuotationGstBreakdownGatePurpose,
} from "@/features/quotation/model/quotation-gst-breakdown-display";
import {
  quotationDownloadFormSchema,
  quotationSaveValidationToastMessage,
  quotationSubmitFormSchema,
  type QuotationFormValues,
} from "@/features/quotation/model/quotation-form.schema";
import { quotationSubmitMasterDataMessage } from "@/features/quotation/model/quotation-submit-master-data";

export type QuotationSubmitExportGateInput = {
  formValues: QuotationFormValues;
  enableGstBreakdown: boolean;
  catalogHints: QuotationCatalogHints;
  catalogTempItems: readonly TempItem[];
};

export type QuotationSubmitGateInput = QuotationSubmitExportGateInput & {
  partyValue: string;
};

export type QuotationSubmitExportGateResult =
  | { ok: true; formValues: QuotationFormValues }
  | { ok: false; message: string };

function validateQuotationLineAndGstGates(
  input: QuotationSubmitExportGateInput,
  formSchema:
    | typeof quotationSubmitFormSchema
    | typeof quotationDownloadFormSchema,
  gstPurpose: QuotationGstBreakdownGatePurpose
): QuotationSubmitExportGateResult {
  const parsed = formSchema.safeParse(input.formValues);
  if (!parsed.success) {
    return {
      ok: false,
      message: quotationSaveValidationToastMessage(parsed.error),
    };
  }

  const gstMessage = quotationGstBreakdownGateMessage(
    input.enableGstBreakdown,
    parsed.data.lines,
    input.catalogHints,
    input.catalogTempItems,
    gstPurpose
  );
  if (gstMessage) {
    return { ok: false, message: gstMessage };
  }

  return { ok: true, formValues: parsed.data };
}

/** PDF / Excel export: same line rules as submit, download-specific gate copy. */
export function validateQuotationDownload(
  input: QuotationSubmitExportGateInput
): QuotationSubmitExportGateResult {
  return validateQuotationLineAndGstGates(
    input,
    quotationDownloadFormSchema,
    "download"
  );
}

/** Submit line + GST gates (used by `validateQuotationSubmit`). */
export function validateQuotationSubmitAndExport(
  input: QuotationSubmitExportGateInput
): QuotationSubmitExportGateResult {
  return validateQuotationLineAndGstGates(
    input,
    quotationSubmitFormSchema,
    "submit"
  );
}

/** Submit adds lead → customer and mock → item rules on top of export line checks. */
export function validateQuotationSubmit(
  input: QuotationSubmitGateInput
): QuotationSubmitExportGateResult {
  const base = validateQuotationSubmitAndExport(input);
  if (!base.ok) return base;

  const masterMessage = quotationSubmitMasterDataMessage(
    input.partyValue,
    base.formValues.lines
  );
  if (masterMessage) {
    return { ok: false, message: masterMessage };
  }

  return base;
}