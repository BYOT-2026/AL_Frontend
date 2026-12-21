import type { ItemComboboxGroup } from "@/components/erp/item-combobox";
import type { QuotationCatalogHints } from "@/features/quotation/model/quotation-catalog-hints";
import {
  quotationDefaultUnitPriceForCatalogKey,
  quotationStockOnHandForCatalogKey,
} from "@/features/quotation/model/quotation-catalog-hints";
import {
  catalogItemKeyFromQuotationLineItem,
  findQuotationCatalogComboboxOption,
  resolveQuotationCatalogItemUom,
  resolveQuotationCatalogMaintainStock,
} from "@/features/quotation/lib/quotation-item-combobox";
import {
  parseCatalogItemKey,
  toCatalogItemKey,
} from "@/features/quotation/model/catalog-item-key";
import {
  createEmptyQuotationLine,
  createEmptyQuotationSplitLine,
  type QuotationFormValues,
  type QuotationServiceItemFormValues,
} from "@/features/quotation/model/quotation-form.schema";
import { quotationServiceItemsToFormRows } from "@/features/quotation/model/quotation-service-items";
import type { QuotationServiceItem } from "@/features/quotation/model/quotation.types";
import { sumStockOnHand } from "@/features/quotation/model/quotation-stock-display";
import type {
  QuotationDetailModel,
  QuotationItemModel,
  QuotationSplit,
} from "@/features/quotation/model/quotation.types";
import { resolveIsStockItemFromApi } from "@/lib/masters/catalog-sku-form-mappers";
import { formatCatalogMoneyForDisplay } from "@/lib/masters/format-catalog-money";
import { formatInventoryQtyForDisplay } from "@/lib/inventory/format-inventory-qty";
import {
  inventoryQtyDelta,
  isNegativeInventoryQty,
  isPositiveInventoryQty,
  sumInventoryQtyStrings,
} from "@/lib/inventory/inventory-qty-math";

export type QuotationUiRow = {
  id: string;
  serverLineId?: string;
  catalogItemKey: string;
  /** `item_name` from quotation detail when the picker has no matching option yet. */
  catalogItemLabel?: string;
  qty: string;
  unitPrice: string;
  remarks: string;
  splitName: string;
  splitQty: string;
  /** Nested split row under the parent line above (not a new item line). */
  isSplitChild?: boolean;
  uom?: string;
  stockOnHand?: string;
  lineTotal?: string;
  maintainStock?: boolean;
  serviceItems?: QuotationServiceItemFormValues[];
};

export function createEmptyQuotationUiRow(): QuotationUiRow {
  return {
    id: crypto.randomUUID(),
    catalogItemKey: "",
    qty: "",
    unitPrice: "",
    remarks: "",
    splitName: "",
    splitQty: "",
    maintainStock: true,
    serviceItems: [],
  };
}

/** Service line (maintain stock off): tag accessories instead of stock qty/price. */
export function quotationUiRowIsServiceLine(
  row: Pick<QuotationUiRow, "maintainStock">
): boolean {
  return row.maintainStock === false;
}

/** Use catalog maintain-stock (goods vs services), not stale row flags after item change. */
export function quotationUiRowShowsAccessoryTagger(
  row: QuotationUiRow,
  groups: readonly ItemComboboxGroup[]
): boolean {
  const key = row.catalogItemKey.trim();
  if (!key) return quotationUiRowIsServiceLine(row);
  return !resolveQuotationCatalogMaintainStock(key, groups);
}

function quotationLineMaintainStockFromDetailItem(
  item: Pick<QuotationItemModel, "typeOfSupply">,
  catalogKey: string,
  catalogGroups: readonly ItemComboboxGroup[]
): boolean {
  if (item.typeOfSupply?.trim()) {
    return resolveIsStockItemFromApi({
      isStockItem: null,
      typeOfSupply: item.typeOfSupply,
    });
  }
  if (catalogKey) {
    return quotationUiRowIsStockCatalogKey(catalogKey, catalogGroups);
  }
  return true;
}

export function applyQuotationCatalogKeyToUiRow(
  row: QuotationUiRow,
  catalogKey: string,
  groups: readonly ItemComboboxGroup[],
  hints: QuotationCatalogHints
): QuotationUiRow {
  const next: QuotationUiRow = {
    ...row,
    catalogItemKey: catalogKey,
    catalogItemLabel: findQuotationCatalogComboboxOption(catalogKey, groups)
      ? undefined
      : row.catalogItemLabel,
    lineTotal: undefined,
    uom: resolveQuotationCatalogItemUom(catalogKey, groups) ?? undefined,
  };

  const defaultPrice = quotationDefaultUnitPriceForCatalogKey(catalogKey, hints);
  if (defaultPrice && !next.unitPrice.trim()) {
    next.unitPrice = defaultPrice;
  }
  const maintainStock = resolveQuotationCatalogMaintainStock(catalogKey, groups);
  next.maintainStock = maintainStock;

  if (!catalogKey.trim()) {
    next.unitPrice = "";
    next.stockOnHand = undefined;
    next.serviceItems = [];
    return next;
  }

  if (!maintainStock) {
    next.stockOnHand = undefined;
    if (row.maintainStock !== false) {
      next.serviceItems = [];
    }
    return next;
  }

  next.serviceItems = [];
  const stock = quotationStockOnHandForCatalogKey(catalogKey, hints);
  next.stockOnHand = stock ?? "";
  return next;
}

/** Point line and tagged service rows from a temp mock to the new item catalog key. */
export function quotationRowsAfterTempMockConvertedToItem(
  rows: readonly QuotationUiRow[],
  tempItemId: string,
  itemCatalogKey: string,
  groups: readonly ItemComboboxGroup[],
  hints: QuotationCatalogHints
): QuotationUiRow[] {
  const fromKey = toCatalogItemKey("temp", tempItemId);
  return rows.map((row) => {
    const serviceItems = row.serviceItems?.map((service) =>
      service.catalogItemKey.trim() === fromKey
        ? { ...service, catalogItemKey: itemCatalogKey }
        : service
    );
    let next =
      row.catalogItemKey.trim() === fromKey
        ? applyQuotationCatalogKeyToUiRow(
            row,
            itemCatalogKey,
            groups,
            hints
          )
        : row;
    if (serviceItems) {
      next = { ...next, serviceItems };
    }
    return next;
  });
}

export function quotationUiRowIsStockCatalogKey(
  catalogKey: string,
  groups: readonly ItemComboboxGroup[]
): boolean {
  const key = catalogKey.trim();
  if (!key) return false;
  const parsed = parseCatalogItemKey(key);
  if (!parsed || parsed.kind === "temp") return false;
  for (const group of groups) {
    const match = group.items.find((item) => item.id === key);
    if (match) return match.maintainStock !== false;
  }
  return true;
}

export type QuotationLineSplitBalanceDisplay = {
  display: string;
  isNegative: boolean;
};

/** Parent line index for a split child row, or null. */
export function quotationUiRowParentLineIndex(
  rows: readonly QuotationUiRow[],
  rowIndex: number
): number | null {
  if (!rows[rowIndex]?.isSplitChild) return null;
  for (let i = rowIndex - 1; i >= 0; i -= 1) {
    if (!rows[i]?.isSplitChild) return i;
  }
  return null;
}

/** Unallocated qty on the parent line (parent qty minus sum of split qtys). */
export function quotationLineSplitBalanceForDisplay(
  rows: readonly QuotationUiRow[],
  parentIndex: number
): QuotationLineSplitBalanceDisplay {
  const parent = rows[parentIndex];
  if (!parent || parent.isSplitChild) {
    return { display: "—", isNegative: false };
  }

  const splitQtys: string[] = [];
  for (let i = parentIndex + 1; i < rows.length; i += 1) {
    const child = rows[i];
    if (!child?.isSplitChild) break;
    splitQtys.push(child.splitQty);
  }

  const splitSum = sumInventoryQtyStrings(splitQtys);
  const balanceWire = inventoryQtyDelta(parent.qty, splitSum ?? "0");
  if (balanceWire === null) {
    return { display: "—", isNegative: false };
  }

  return {
    display: formatInventoryQtyForDisplay(balanceWire),
    isNegative: isNegativeInventoryQty(balanceWire),
  };
}

/** Last item line in the table (following rows, if any, are only split children). */
export function quotationUiRowIsLastParentLine(
  rows: readonly QuotationUiRow[],
  index: number
): boolean {
  const row = rows[index];
  if (!row || row.isSplitChild) return false;
  for (let i = index + 1; i < rows.length; i += 1) {
    if (!rows[i]?.isSplitChild) return false;
  }
  return true;
}

/** Last row in a split group (parent with no children, or the final split child). */
export function quotationUiRowIsLastInSplitGroup(
  rows: readonly QuotationUiRow[],
  index: number
): boolean {
  const row = rows[index];
  if (!row) return false;

  const parentIndex = row.isSplitChild
    ? quotationUiRowParentLineIndex(rows, index)
    : index;
  if (parentIndex == null) return false;

  let lastIndex = parentIndex;
  for (let i = parentIndex + 1; i < rows.length; i += 1) {
    if (!rows[i]?.isSplitChild) break;
    lastIndex = i;
  }
  return index === lastIndex;
}

export function quotationUiRowIsLastTableRow(
  rows: readonly QuotationUiRow[],
  index: number
): boolean {
  return index === rows.length - 1;
}

/** Drop nested split rows when split mode is turned off (they are not shown as continuations). */
export function quotationUiRowsAfterSplitDisabled(
  rows: readonly QuotationUiRow[]
): QuotationUiRow[] {
  return rows.filter((row) => !row.isSplitChild);
}

export function quotationUiRowIsSplitContinuation(
  rows: readonly QuotationUiRow[],
  index: number,
  enableSplit: boolean,
  _groups: readonly ItemComboboxGroup[]
): boolean {
  if (!enableSplit || index <= 0) return false;
  const row = rows[index];
  if (row?.isSplitChild) return true;
  const previous = rows[index - 1];
  const key = row?.catalogItemKey.trim() ?? "";
  if (!key || key !== previous?.catalogItemKey.trim()) return false;
  return parseCatalogItemKey(key) != null;
}

export function quotationFormValuesToUiRows(
  values: QuotationFormValues
): QuotationUiRow[] {
  const rows: QuotationUiRow[] = [];

  for (const line of values.lines) {
    const catalogItemKey = line.catalogItemKey?.trim() ?? "";
    if (!catalogItemKey && line.splits.length === 0) {
      rows.push({
        id: line.clientKey,
        serverLineId: line.serverLineId,
        catalogItemKey: "",
        qty: line.qty,
        unitPrice: line.unitPrice,
        remarks: line.remarks?.trim() ?? "",
        splitName: "",
        splitQty: "",
        uom: line.uom,
        stockOnHand: line.stockOnHand,
        lineTotal: line.lineTotal,
        maintainStock: line.maintainStock ?? true,
        serviceItems: line.serviceItems ?? [],
      });
      continue;
    }

    rows.push({
      id: line.clientKey,
      serverLineId: line.serverLineId,
      catalogItemKey,
      qty: line.qty,
      unitPrice: line.unitPrice,
      remarks: line.remarks?.trim() ?? "",
      splitName: "",
      splitQty: "",
      uom: line.uom,
      stockOnHand: line.stockOnHand,
      lineTotal: line.lineTotal,
      maintainStock: line.maintainStock ?? true,
      serviceItems: line.serviceItems ?? [],
    });

    if (!values.enableSplit) continue;

    for (const split of line.splits) {
      rows.push({
        id: split.clientKey,
        catalogItemKey,
        qty: line.qty,
        unitPrice: line.unitPrice,
        remarks: split.remarks?.trim() ?? "",
        splitName: split.splitKey,
        splitQty: split.splitQty,
        isSplitChild: true,
        uom: line.uom,
        stockOnHand: line.stockOnHand,
      });
    }
  }

  return rows.length > 0 ? rows : [createEmptyQuotationUiRow()];
}

function quotationUiRowIsDefaultPlaceholderQty(qty: string): boolean {
  return qty.trim() === "";
}

/** Blank row the user can keep at the bottom while editing another line above. */
function quotationUiParentRowIsTrailingBlankPlaceholder(
  row: QuotationUiRow,
  splits: readonly { splitKey: string; splitQty: string }[],
  isLastParentRow: boolean,
  anotherParentHasCatalogItem: boolean
): boolean {
  if (!isLastParentRow || !anotherParentHasCatalogItem) return false;
  if (row.catalogItemKey.trim() !== "") return false;
  if (row.unitPrice.trim() !== "") return false;
  if (!quotationUiRowIsDefaultPlaceholderQty(row.qty)) return false;
  if (
    splits.some(
      (split) =>
        split.splitKey.trim() !== "" ||
        !quotationUiRowIsDefaultPlaceholderQty(split.splitQty)
    )
  ) {
    return false;
  }
  return !(row.serviceItems ?? []).some((service) =>
    service.catalogItemKey.trim()
  );
}

export function quotationUiRowsToFormValues(input: {
  rows: readonly QuotationUiRow[];
  enableSplit: boolean;
  termsAndConditions: string;
  reason?: string;
  catalogGroups?: readonly ItemComboboxGroup[];
}): QuotationFormValues {
  const { rows, enableSplit, termsAndConditions, reason = "", catalogGroups } =
    input;
  const lines: QuotationFormValues["lines"] = [];
  const parentRows = rows.filter((row) => !row.isSplitChild);
  const lastParentRowId = parentRows.at(-1)?.id;
  const anotherParentHasCatalogItem = parentRows.some((row) =>
    Boolean(row.catalogItemKey.trim())
  );

  let index = 0;
  while (index < rows.length) {
    const row = rows[index]!;
    if (row.isSplitChild) {
      index += 1;
      continue;
    }

    const catalogItemKey = row.catalogItemKey.trim();
    const splits: QuotationFormValues["lines"][number]["splits"] = [];
    if (enableSplit) {
      let next = index + 1;
      while (next < rows.length && rows[next]?.isSplitChild) {
        const splitRow = rows[next]!;
        splits.push({
          ...createEmptyQuotationSplitLine(),
          clientKey: splitRow.id,
          splitKey: splitRow.splitName,
          splitQty: splitRow.splitQty,
          remarks: splitRow.remarks,
        });
        next += 1;
      }
      index = next;
    } else {
      index += 1;
    }

    const isLastParentRow = row.id === lastParentRowId;
    if (
      quotationUiParentRowIsTrailingBlankPlaceholder(
        row,
        splits,
        isLastParentRow,
        anotherParentHasCatalogItem
      )
    ) {
      continue;
    }

    const maintainStock =
      catalogGroups && catalogItemKey
        ? resolveQuotationCatalogMaintainStock(catalogItemKey, catalogGroups)
        : row.maintainStock ?? true;
    const serviceItems =
      maintainStock === false ? row.serviceItems ?? [] : [];

    lines.push({
      clientKey: row.id,
      serverLineId: row.serverLineId,
      catalogItemKey: catalogItemKey || undefined,
      qty: row.qty,
      unitPrice: row.unitPrice,
      remarks: row.remarks,
      uom: row.uom,
      stockOnHand: row.stockOnHand,
      lineTotal: row.lineTotal,
      maintainStock,
      serviceItems,
      splits,
    });
  }

  return {
    enableSplit,
    termsAndConditions,
    reason,
    lines: lines.length > 0 ? lines : [createEmptyQuotationLine()],
  };
}

/** Reapply split-line remarks (not on OpenAPI splits) after POST/PATCH hydration. */
export function quotationUiRowsWithDraftRemarks(
  hydratedRows: readonly QuotationUiRow[],
  savedLines: QuotationFormValues["lines"]
): QuotationUiRow[] {
  const lineByServerId = new Map(
    savedLines
      .filter((line) => line.serverLineId?.trim())
      .map((line) => [line.serverLineId!.trim(), line] as const)
  );

  let savedParentIndex = 0;
  const savedParentLines = savedLines;

  return hydratedRows.map((row, rowIndex) => {
    if (row.isSplitChild) {
      const parentIndex = quotationUiRowParentLineIndex(hydratedRows, rowIndex);
      const parentRow =
        parentIndex != null ? hydratedRows[parentIndex] : undefined;
      const parentLine =
        (parentRow?.serverLineId
          ? lineByServerId.get(parentRow.serverLineId.trim())
          : undefined) ?? savedParentLines[savedParentIndex];
      const split = parentLine?.splits.find(
        (entry) => entry.splitKey.trim() === row.splitName.trim()
      );
      const remarks = split?.remarks?.trim() ?? "";
      return remarks ? { ...row, remarks } : row;
    }

    const savedLine =
      (row.serverLineId
        ? lineByServerId.get(row.serverLineId.trim())
        : undefined) ?? savedParentLines[savedParentIndex];
    savedParentIndex += 1;
    const remarks = savedLine?.remarks?.trim() ?? "";
    return remarks ? { ...row, remarks } : row;
  });
}

export type QuotationDetailToUiRowsOptions = {
  /** Use after save when the user turned split off; ignores stale splits from GET until the API clears them. */
  enableSplit?: boolean;
};

export function quotationDetailToUiRows(
  detail: QuotationDetailModel,
  splitsByItemId: ReadonlyMap<string, readonly QuotationSplit[]>,
  serviceItemsByItemId: ReadonlyMap<string, readonly QuotationServiceItem[]> = new Map(),
  catalogGroups: readonly ItemComboboxGroup[] = [],
  options?: QuotationDetailToUiRowsOptions
): { rows: QuotationUiRow[]; enableSplit: boolean; terms: string } {
  const lines = detail.items.map((item) => {
    const splits = splitsByItemId.get(item.id) ?? [];
    const serviceItems = quotationServiceItemsToFormRows(
      serviceItemsByItemId.get(item.id) ?? []
    );
    const catalogItemKey = catalogItemKeyFromQuotationLineItem(
      item,
      catalogGroups
    );
    const maintainStock = quotationLineMaintainStockFromDetailItem(
      item,
      catalogItemKey,
      catalogGroups
    );
    return {
      clientKey: crypto.randomUUID(),
      serverLineId: item.id,
      catalogItemKey,
      qty: formatInventoryQtyForDisplay(item.qty),
      unitPrice: item.unitPrice
        ? formatCatalogMoneyForDisplay(item.unitPrice)
        : "",
      uom: item.uom ?? undefined,
      stockOnHand: sumStockOnHand(item.stock),
      lineTotal: item.lineTotal
        ? formatCatalogMoneyForDisplay(item.lineTotal)
        : "",
      remarks: item.remarks?.trim() ?? "",
      maintainStock,
      serviceItems,
      splits: splits.map((split) => ({
        clientKey: crypto.randomUUID(),
        serverSplitId: split.id,
        splitKey: split.split_key,
        splitQty: formatInventoryQtyForDisplay(split.split_value),
      })),
    } satisfies QuotationFormValues["lines"][number];
  });

  const serverHasSplits = lines.some((line) => line.splits.length > 0);
  const enableSplit = options?.enableSplit ?? serverHasSplits;
  const linesForForm =
    enableSplit === false
      ? lines.map((line) => ({ ...line, splits: [] }))
      : lines;
  const formValues: QuotationFormValues = {
    enableSplit,
    termsAndConditions: detail.termsAndConditions ?? "",
    reason: detail.reason ?? "",
    lines: linesForForm.length > 0 ? linesForForm : [createEmptyQuotationLine()],
  };

  const rows = quotationFormValuesToUiRows(formValues).map((row) => {
    const serverId = row.serverLineId;
    if (!serverId) return row;
    const item = detail.items.find((line) => line.id === serverId);
    const catalogItemLabel = item?.itemName?.trim();
    if (!catalogItemLabel) return row;
    return { ...row, catalogItemLabel };
  });

  return {
    rows,
    enableSplit,
    terms: detail.termsAndConditions ?? "",
  };
}

export function quotationUiRowsHaveSavableLine(
  rows: readonly QuotationUiRow[]
): boolean {
  return rows.some((row) => {
    if (row.isSplitChild || row.catalogItemKey.trim() === "") return false;
    if (quotationUiRowIsServiceLine(row)) {
      return (row.serviceItems ?? []).some((service) =>
        service.catalogItemKey.trim()
      );
    }
    return isPositiveInventoryQty(row.qty.trim());
  });
}