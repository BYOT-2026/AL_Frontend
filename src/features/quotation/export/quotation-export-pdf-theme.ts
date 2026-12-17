import {
  QUOTATION_EXPORT_BRAND_GOLD_LIGHT_RGB,
  QUOTATION_EXPORT_BRAND_GOLD_RGB,
  QUOTATION_EXPORT_BRAND_HEADER_TEXT_RGB,
} from "@/features/quotation/export/quotation-export-brand-colors";

/** Side margins — ~11 mm on A4 (was ~15 mm). */
export const QUOTATION_EXPORT_PDF_MARGIN_X_PT = 32;

export const QUOTATION_EXPORT_PDF_MARGIN_TOP_PT = 32;

export const QUOTATION_EXPORT_PDF_MARGIN_BOTTOM_PT = 44;

/** Space after letterhead rule before “Quotation”. */
export const QUOTATION_EXPORT_PDF_AFTER_LETTERHEAD_GAP_PT = 16;

/** Space after title / party block before first table section. */
export const QUOTATION_EXPORT_PDF_BEFORE_TABLES_GAP_PT = 12;

/** Space between table sections and before terms. */
export const QUOTATION_EXPORT_PDF_BETWEEN_TABLES_GAP_PT = 14;

export const QUOTATION_EXPORT_PDF_TABLE_CELL_PADDING_PT = {
  top: 2,
  right: 3,
  bottom: 2,
  left: 3,
} as const;

export const QUOTATION_EXPORT_PDF_TABLE_HEAD_MIN_CELL_HEIGHT_PT = 17;

/** Muted rule colour for table row separators. */
export const QUOTATION_EXPORT_PDF_RULE_RGB: [number, number, number] = [
  214, 203, 188,
];

/** Secondary body copy (company lines, terms). */
export const QUOTATION_EXPORT_PDF_MUTED_TEXT_RGB: [number, number, number] = [
  92, 83, 74,
];

/** Small caps section labels. */
export const QUOTATION_EXPORT_PDF_LABEL_TEXT_RGB: [number, number, number] = [
  130, 112, 92,
];

export const QUOTATION_EXPORT_PDF_COLORS = {
  brandGold: QUOTATION_EXPORT_BRAND_GOLD_RGB,
  brandGoldLight: QUOTATION_EXPORT_BRAND_GOLD_LIGHT_RGB,
  ink: QUOTATION_EXPORT_BRAND_HEADER_TEXT_RGB,
  rule: QUOTATION_EXPORT_PDF_RULE_RGB,
  muted: QUOTATION_EXPORT_PDF_MUTED_TEXT_RGB,
  label: QUOTATION_EXPORT_PDF_LABEL_TEXT_RGB,
  paper: [255, 255, 255] as [number, number, number],
  zebra: [252, 249, 244] as [number, number, number],
};