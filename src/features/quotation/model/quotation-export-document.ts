import type { QuotationExportPartyBlock } from "@/features/quotation/model/quotation-export-party";
import {
  buildQuotationSplitPreviewTablesFromUiRows,
  flattenQuotationSplitPreviewGroups,
  type QuotationSplitPreviewTableLine,
  type QuotationSplitwisePreviewTableLine,
} from "@/features/quotation/model/quotation-split-preview";
import type { QuotationUiRow } from "@/features/quotation/model/quotation-ui-rows";
import { buildQuotationExportGrandTotalCells } from "@/features/quotation/model/quotation-export-grand-totals";
import {
  QUOTATION_EXPORT_DEFAULT_COMPANY_MOBILE,
  QUOTATION_EXPORT_DEFAULT_COMPANY_NAME,
} from "@/lib/settings/company-details-setting";

export const QUOTATION_EXPORT_AREAWISE_TABLE_TITLE = "Areawise";

/** @deprecated Use settings `company_name` or {@link QUOTATION_EXPORT_DEFAULT_COMPANY_NAME}. */
export const QUOTATION_EXPORT_COMPANY_TITLE = QUOTATION_EXPORT_DEFAULT_COMPANY_NAME;
/** @deprecated Use settings `company_mobile` or {@link QUOTATION_EXPORT_DEFAULT_COMPANY_MOBILE}. */
export const QUOTATION_EXPORT_COMPANY_MOBILE =
  QUOTATION_EXPORT_DEFAULT_COMPANY_MOBILE;

export const QUOTATION_EXPORT_IMAGE_COLUMN_HEADER = "Image";

export type QuotationExportTableRow = {
  cells: readonly string[];
  imageUrl: string | null;
};

export type QuotationExportTable = {
  title: string;
  columnHeaders: readonly string[];
  rows: readonly QuotationExportTableRow[];
  /** Same length as `columnHeaders`; omitted when there are no line rows. */
  grandTotalRow?: readonly string[];
};

export type QuotationExportDocument = {
  companyTitle: string;
  companyMobile: string;
  companyEmail: string | null;
  companyAddress: string | null;
  party: QuotationExportPartyBlock;
  tables: readonly QuotationExportTable[];
  termsAndConditions: string;
};

export type BuildQuotationExportTableOptions = Parameters<
  typeof buildQuotationSplitPreviewTablesFromUiRows
>[1];

export type QuotationExportContentOptions = {
  includeDescription: boolean;
  includeImage: boolean;
  includeRemarks: boolean;
};

const DEFAULT_QUOTATION_EXPORT_CONTENT_OPTIONS: QuotationExportContentOptions =
  {
    includeDescription: false,
    includeImage: false,
    includeRemarks: false,
  };

function lineToExportRow(
  line: QuotationSplitPreviewTableLine,
  options: {
    includeGst: boolean;
    includeRemarks: boolean;
    includeDescription: boolean;
    includeImage: boolean;
  }
): QuotationExportTableRow {
  const remarks =
    options.includeRemarks && line.remarksDisplay !== "—"
      ? line.remarksDisplay
      : "";
  const middleGst = options.includeGst
    ? [line.gstRateDisplay ?? "—", line.gstValueDisplay ?? "—"]
    : [];
  const remarkCell = options.includeRemarks ? [remarks] : [];
  const imageCell = options.includeImage ? [""] : [];

  return {
    cells: [
      line.itemLabel,
      ...(options.includeDescription ? [line.descriptionDisplay] : []),
      line.qtyDisplay,
      line.priceDisplay,
      line.amountDisplay,
      ...middleGst,
      ...remarkCell,
      ...imageCell,
    ],
    imageUrl: options.includeImage ? line.imageUrl : null,
  };
}

function combinedExportColumns(
  includeGst: boolean,
  content: QuotationExportContentOptions
): readonly string[] {
  const gst = includeGst ? (["GST rate", "GST value"] as const) : [];
  return [
    "Item",
    ...(content.includeDescription ? (["Description"] as const) : []),
    "Qty",
    "Price",
    "Amount",
    ...gst,
    ...(content.includeRemarks ? (["Remarks"] as const) : []),
    ...(content.includeImage ? ([QUOTATION_EXPORT_IMAGE_COLUMN_HEADER] as const) : []),
  ] as const;
}

function splitwiseExportColumns(): readonly string[] {
  return ["Area", "Item", "Split qty", "Price", "Amount"] as const;
}

function splitwiseLineToExportRow(
  line: QuotationSplitwisePreviewTableLine
): QuotationExportTableRow {
  return {
    cells: [
      line.areaDisplay,
      line.itemLabel,
      line.qtyDisplay,
      line.priceDisplay,
      line.amountDisplay,
    ],
    imageUrl: null,
  };
}

function combinedTableFromLines(
  title: string,
  lines: readonly QuotationSplitPreviewTableLine[],
  includeGst: boolean,
  content: QuotationExportContentOptions
): QuotationExportTable {
  const columnHeaders = combinedExportColumns(includeGst, content);
  const rows = lines.map((line) =>
    lineToExportRow(line, {
      includeGst,
      includeRemarks: content.includeRemarks,
      includeDescription: content.includeDescription,
      includeImage: content.includeImage,
    })
  );
  const sumColumnHeaders = includeGst
    ? (["Amount", "GST value"] as const)
    : (["Amount"] as const);
  return {
    title,
    columnHeaders,
    rows,
    grandTotalRow:
      rows.length > 0
        ? buildQuotationExportGrandTotalCells(columnHeaders, rows, {
            labelColumnHeader: "Item",
            sumColumnHeaders,
          })
        : undefined,
  };
}

function splitwiseTableFromLines(
  lines: readonly QuotationSplitwisePreviewTableLine[]
): QuotationExportTable {
  const columnHeaders = splitwiseExportColumns();
  const rows = lines.map((line) => splitwiseLineToExportRow(line));
  return {
    title: QUOTATION_EXPORT_AREAWISE_TABLE_TITLE,
    columnHeaders,
    rows,
    grandTotalRow:
      rows.length > 0
        ? buildQuotationExportGrandTotalCells(columnHeaders, rows, {
            labelColumnHeader: "Area",
            sumColumnHeaders: ["Amount"],
          })
        : undefined,
  };
}

export function buildQuotationExportDocument(input: {
  party: QuotationExportPartyBlock;
  termsAndConditions: string;
  enableSplit: boolean;
  enableGstBreakdown: boolean;
  rows: readonly QuotationUiRow[];
  tableOptions: BuildQuotationExportTableOptions;
  companyTitle?: string;
  companyMobile?: string;
  companyEmail?: string | null;
  companyAddress?: string | null;
  includeDescription?: boolean;
  includeImage?: boolean;
  includeRemarks?: boolean;
}): QuotationExportDocument {
  const { combined, bySplit } = buildQuotationSplitPreviewTablesFromUiRows(
    input.rows,
    input.tableOptions
  );
  const includeGst = input.enableGstBreakdown;
  const content: QuotationExportContentOptions = {
    includeDescription:
      input.includeDescription ??
      DEFAULT_QUOTATION_EXPORT_CONTENT_OPTIONS.includeDescription,
    includeImage:
      input.includeImage ?? DEFAULT_QUOTATION_EXPORT_CONTENT_OPTIONS.includeImage,
    includeRemarks:
      input.includeRemarks ??
      DEFAULT_QUOTATION_EXPORT_CONTENT_OPTIONS.includeRemarks,
  };
  const tables: QuotationExportTable[] = [];

  if (input.enableSplit && bySplit.length > 0) {
    if (combined.length > 0) {
      tables.push(
        combinedTableFromLines("Combined", combined, includeGst, content)
      );
    }
    const splitwiseLines = flattenQuotationSplitPreviewGroups(bySplit);
    if (splitwiseLines.length > 0) {
      tables.push(splitwiseTableFromLines(splitwiseLines));
    }
  } else if (combined.length > 0) {
    tables.push(
      combinedTableFromLines("Combined", combined, includeGst, content)
    );
  }

  const companyEmail = input.companyEmail?.trim() || null;
  const companyAddress = input.companyAddress?.trim() || null;

  return {
    companyTitle:
      input.companyTitle?.trim() || QUOTATION_EXPORT_DEFAULT_COMPANY_NAME,
    companyMobile:
      input.companyMobile?.trim() || QUOTATION_EXPORT_DEFAULT_COMPANY_MOBILE,
    companyEmail,
    companyAddress,
    party: input.party,
    tables,
    termsAndConditions: input.termsAndConditions.trim(),
  };
}
