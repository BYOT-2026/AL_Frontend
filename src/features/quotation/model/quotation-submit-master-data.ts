import { parseEnquiryPartyValue } from "@/features/enquiry/model/enquiry-form.schema";
import { parseCatalogItemKey } from "@/features/quotation/model/catalog-item-key";
import type { QuotationLineFormValues } from "@/features/quotation/model/quotation-form.schema";
import type { QuotationUiRow } from "@/features/quotation/model/quotation-ui-rows";

export type QuotationUiMockHighlightTargets = {
  lineItemRowIds: ReadonlySet<string>;
  accessoryRowIds: ReadonlySet<string>;
};

export function quotationPartyNeedsLeadConversion(partyValue: string): boolean {
  return parseEnquiryPartyValue(partyValue)?.kind === "lead";
}

export function quotationCatalogKeysFromFormLines(
  lines: readonly QuotationLineFormValues[]
): string[] {
  const keys: string[] = [];
  for (const line of lines) {
    const lineKey = line.catalogItemKey?.trim() ?? "";
    if (lineKey) keys.push(lineKey);
    for (const service of line.serviceItems ?? []) {
      const serviceKey = service.catalogItemKey.trim();
      if (serviceKey) keys.push(serviceKey);
    }
  }
  return keys;
}

export function quotationFormUsesMockCatalogKeys(
  lines: readonly QuotationLineFormValues[]
): boolean {
  return quotationCatalogKeysFromFormLines(lines).some(
    (key) => parseCatalogItemKey(key)?.kind === "temp"
  );
}

function catalogKeyIsMock(catalogKey: string): boolean {
  const key = catalogKey.trim();
  if (!key) return false;
  return parseCatalogItemKey(key)?.kind === "temp";
}

/** Rows to highlight after a submit blocked by mock → item conversion. */
export function quotationUiMockHighlightTargets(
  rows: readonly QuotationUiRow[]
): QuotationUiMockHighlightTargets {
  const lineItemRowIds = new Set<string>();
  const accessoryRowIds = new Set<string>();

  for (const row of rows) {
    if (row.isSplitChild) continue;

    if (catalogKeyIsMock(row.catalogItemKey)) {
      lineItemRowIds.add(row.id);
      continue;
    }

    const serviceItems = row.serviceItems ?? [];
    if (serviceItems.some((item) => catalogKeyIsMock(item.catalogItemKey))) {
      accessoryRowIds.add(row.id);
    }
  }

  return { lineItemRowIds, accessoryRowIds };
}

/** Submit requires a customer party and item-master catalog keys only. */
export function quotationSubmitMasterDataMessage(
  partyValue: string,
  lines: readonly QuotationLineFormValues[]
): string {
  const needsLeadConversion = quotationPartyNeedsLeadConversion(partyValue);
  const needsMockConversion = quotationFormUsesMockCatalogKeys(lines);

  if (!needsLeadConversion && !needsMockConversion) return "";

  if (needsLeadConversion && needsMockConversion) {
    return "Convert the lead to a customer and convert all mocks to items before submitting";
  }
  if (needsLeadConversion) {
    return "Convert the lead to a customer before submitting";
  }
  return "Convert all mocks to items before submitting";
}