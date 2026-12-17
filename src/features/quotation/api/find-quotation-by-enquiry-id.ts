import { listQuotations } from "@/features/quotation/api/list-quotations";
import type { QuotationListItemModel } from "@/features/quotation/model/quotation.types";

const PAGE_SIZE = 50;
const MAX_SCAN_PAGES = 25;

async function scanQuotationsForEnquiry(
  enquiryId: string,
  status?: string
): Promise<QuotationListItemModel | null> {
  const target = enquiryId.trim();
  if (!target) return null;

  let offset = 0;
  for (let pageIndex = 0; pageIndex < MAX_SCAN_PAGES; pageIndex++) {
    const page = await listQuotations({
      ...(status ? { status } : {}),
      limit: PAGE_SIZE,
      offset,
    });
    const match = page.items.find((row) => row.enquiryId === target);
    if (match) return match;

    offset += page.items.length;
    if (page.items.length === 0 || offset >= page.total) {
      return null;
    }
  }
  return null;
}

/** Locates the quotation list row for an enquiry (draft first, then any status). */
export async function findQuotationListItemByEnquiryId(
  enquiryId: string
): Promise<QuotationListItemModel | null> {
  const draft = await scanQuotationsForEnquiry(enquiryId, "draft");
  if (draft) return draft;
  return scanQuotationsForEnquiry(enquiryId);
}

/** Locates the quotation created for an enquiry (draft first, then any status). */
export async function findQuotationIdByEnquiryId(
  enquiryId: string
): Promise<string | null> {
  const row = await findQuotationListItemByEnquiryId(enquiryId);
  return row?.id ?? null;
}

export async function resolveQuotationIdForEnquiry(
  enquiryId: string,
  options?: { quotationIdFromSubmit?: string | null }
): Promise<string | null> {
  const fromSubmit = options?.quotationIdFromSubmit?.trim();
  if (fromSubmit) return fromSubmit;
  return findQuotationIdByEnquiryId(enquiryId);
}