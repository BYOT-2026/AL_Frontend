/**
 * Signify (Philips) invoices: 12-digit material code, then description, then
 * `EOC:` (15 digits) and `EAN:` (13 digits). Shrey Electro: dedicated Part No.
 * column (12 digits, sometimes with a trailing letter).
 */

/** Strip labelled EAN / EOC (and glued `EAN890…`) segments from invoice text. */
const EAN_EOC_SEGMENT_PATTERN =
  /(?:^|[\s(/,;])(?:ean|eoc)\s*[:#-]?\s*[\dA-Za-z][\dA-Za-z._-]*/gi;
const EAN_EOC_GLUED_PREFIX_PATTERN = /^(?:ean|eoc)[\s:#-]*/i;

/** GTIN / EAN lengths — not vendor part numbers (part numbers are 12 digits). */
const EAN_BARCODE_DIGIT_LENGTHS = new Set([8, 13, 14]);
const EOC_BARCODE_DIGIT_LENGTH = 15;
const PART_NUMBER_DIGIT_LENGTH = 12;

export function stripGrnInvoiceEanEocFromText(value: string): string {
  return value
    .replace(EAN_EOC_SEGMENT_PATTERN, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isGrnEanBarcodeDigits(digits: string): boolean {
  return EAN_BARCODE_DIGIT_LENGTHS.has(digits.length);
}

function isGrnEocBarcodeDigits(digits: string): boolean {
  return digits.length === EOC_BARCODE_DIGIT_LENGTH;
}

function isGrnEanEocLabelledValue(value: string): boolean {
  return EAN_EOC_GLUED_PREFIX_PATTERN.test(value.trim());
}

function isRejectedNumericIdentifier(digits: string): boolean {
  return isGrnEanBarcodeDigits(digits) || isGrnEocBarcodeDigits(digits);
}

/** Pull the 12-digit material / part number from merged Material/Description text. */
export function extractGrnInvoicePartNumberFromText(
  text: string | null | undefined
): string | null {
  if (!text?.trim()) return null;
  const cleaned = stripGrnInvoiceEanEocFromText(text.trim());
  if (!cleaned) return null;

  const suffixMatch = cleaned.match(/\b(\d{12})[A-Za-z]\b/);
  if (suffixMatch) return suffixMatch[1];

  const hyphenMatches = [...cleaned.matchAll(/-\s*(\d{12})\b/g)];
  if (hyphenMatches.length > 0) {
    const part = hyphenMatches[hyphenMatches.length - 1][1];
    if (part) return part;
  }

  const firstLine = cleaned.split(/\n/)[0]?.trim() ?? cleaned;
  const firstLineDigits = firstLine.replace(/\s/g, "");
  if (firstLineDigits.length === PART_NUMBER_DIGIT_LENGTH && /^\d+$/.test(firstLineDigits)) {
    return firstLineDigits;
  }

  const leadMatch = firstLine.match(/^(\d{12})\b/);
  if (leadMatch) return leadMatch[1];

  return null;
}

export function grnInvoiceMaterialDisplayDescription(
  description: string,
  partNumber: string | null
): string {
  let text = stripGrnInvoiceEanEocFromText(description);
  if (!text) return text;

  if (partNumber) {
    text = text.replace(new RegExp(`\\b${partNumber}[A-Za-z]?\\b`, "g"), " ");
  }
  text = text.replace(/\b\d{12,}\s*-\s*\d{12}\b/g, " ");
  text = text.replace(/^\d{12}[A-Za-z]?\s*/, "");

  return text.replace(/\s+/g, " ").trim();
}

function normalizeGrnInvoicePartNumberCandidate(value: string): string | null {
  let trimmed = value.trim();
  if (!trimmed || isGrnEanEocLabelledValue(trimmed)) return null;

  const extracted = extractGrnInvoicePartNumberFromText(trimmed);
  if (extracted) return extracted;

  trimmed = stripGrnInvoiceEanEocFromText(trimmed);
  if (!trimmed || isGrnEanEocLabelledValue(trimmed)) return null;

  const digitsOnly = trimmed.replace(/\s/g, "");
  if (/^\d+$/.test(digitsOnly)) {
    if (isRejectedNumericIdentifier(digitsOnly)) return null;
    if (digitsOnly.length === PART_NUMBER_DIGIT_LENGTH) return digitsOnly;
    return null;
  }

  return trimmed;
}

/** Drops EAN / EOC identifiers; keeps 12-digit material codes and alphanumeric part numbers. */
export function sanitizeGrnInvoicePartNumber(
  code: string | null | undefined
): string | null {
  if (!code?.trim()) return null;

  const fromWhole = extractGrnInvoicePartNumberFromText(code);
  if (fromWhole) return fromWhole;

  const segments = code
    .split(/[/|,;]+/)
    .map((segment) => segment.trim())
    .filter(Boolean);
  const candidates = segments.length > 0 ? segments : [code.trim()];

  for (const candidate of candidates) {
    const normalized = normalizeGrnInvoicePartNumberCandidate(candidate);
    if (normalized) return normalized;
  }

  return null;
}

export function resolveGrnInvoiceLinePartNumber(input: {
  partNumber?: string | null;
  legacySupplierCode?: string | null;
  description: string;
}): string | null {
  const fromField = sanitizeGrnInvoicePartNumber(
    input.partNumber ?? input.legacySupplierCode
  );
  if (fromField) return fromField;
  return extractGrnInvoicePartNumberFromText(input.description);
}

/** @deprecated use `sanitizeGrnInvoicePartNumber` */
export const sanitizeGrnInvoiceSupplierCode = sanitizeGrnInvoicePartNumber;

/** @deprecated */
export function isGrnIgnorableInvoiceSupplierCode(code: string): boolean {
  return sanitizeGrnInvoicePartNumber(code) === null;
}