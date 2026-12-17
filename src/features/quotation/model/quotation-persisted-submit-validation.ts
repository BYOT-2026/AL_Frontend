import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import type { TempItem } from "@/features/temp-item/model/temp-item.types";
import { quotationDetailToFormValuesFromMaps } from "@/features/quotation/model/quotation-form-mappers";
import type { QuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import { quotationPersistedLineHasTempItem } from "@/features/quotation/model/quotation-line-sync";
import {
  validateQuotationSubmit,
  type QuotationSubmitExportGateResult,
} from "@/features/quotation/model/quotation-submit-export-gates";
import { quotationSubmitMasterDataMessage } from "@/features/quotation/model/quotation-submit-master-data";
import type {
  QuotationDetailModel,
  QuotationServiceItem,
  QuotationSplit,
} from "@/features/quotation/model/quotation.types";

const PERSISTED_OUT_OF_SYNC_MESSAGE =
  "Your latest line changes were not saved. Save the quotation, then submit again.";

export type QuotationPersistedSubmitValidationInput = {
  detail: QuotationDetailModel;
  partyValue: string;
  enableGstBreakdown: boolean;
  catalogHints: QuotationCatalogHints;
  catalogTempItems: readonly TempItem[];
  catalogGroups: readonly ItemComboboxGroup[];
  splitsByItemId: ReadonlyMap<string, QuotationSplit[]>;
  serviceItemsByItemId: ReadonlyMap<string, QuotationServiceItem[]>;
};

/** Validate submit gates against persisted quotation lines (GET detail), not UI-only state. */
export function validateQuotationPersistedForSubmit(
  input: QuotationPersistedSubmitValidationInput
): QuotationSubmitExportGateResult {
  if (quotationPersistedLineHasTempItem(input.detail.items)) {
    return {
      ok: false,
      message: quotationSubmitMasterDataMessage(
        input.partyValue,
        quotationDetailToFormValuesFromMaps(
          input.detail,
          input.splitsByItemId,
          input.serviceItemsByItemId,
          input.catalogGroups
        ).lines
      ),
    };
  }

  const formValues = quotationDetailToFormValuesFromMaps(
    input.detail,
    input.splitsByItemId,
    input.serviceItemsByItemId,
    input.catalogGroups
  );

  const gate = validateQuotationSubmit({
    formValues,
    enableGstBreakdown: input.enableGstBreakdown,
    catalogHints: input.catalogHints,
    catalogTempItems: input.catalogTempItems,
    partyValue: input.partyValue,
  });

  if (!gate.ok) {
    return gate;
  }

  return { ok: true, formValues: gate.formValues };
}

export function quotationPersistedLinesMismatchMessage(
  expectedLineCount: number,
  persistedItems: readonly { id: string }[]
): string | null {
  if (persistedItems.length !== expectedLineCount) {
    return PERSISTED_OUT_OF_SYNC_MESSAGE;
  }
  return null;
}