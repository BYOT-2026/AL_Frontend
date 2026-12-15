import type { GrnDetail } from "@/features/grn/model/grn.types";
import {
  formatGrnNumberForDisplay,
  formatGrnStatus,
} from "@/features/grn/model/format-grn-status";
import { haystackMatchesListSearch } from "@/lib/search/list-haystack-search";

/** Fields users expect in the GRN list search box (incl. supplier). */
export function grnListSearchHaystack(grn: GrnDetail): string {
  return [
    formatGrnNumberForDisplay(grn.grnNumber),
    grn.grnNumber,
    grn.supplierName,
    grn.invoiceNumber,
    formatGrnStatus(grn.status),
    grn.status,
    grn.createdByName,
    grn.id,
  ]
    .filter(Boolean)
    .join(" ");
}

export function grnMatchesListSearch(grn: GrnDetail, query: string): boolean {
  return haystackMatchesListSearch(grnListSearchHaystack(grn), query);
}