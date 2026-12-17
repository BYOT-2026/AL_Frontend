import type { QuotationLineFormValues } from "@/features/quotation/model/quotation-form.schema";
import type { QuotationItemModel } from "@/features/quotation/model/quotation.types";

type LineWithOptionalServerId = Pick<
  QuotationLineFormValues,
  "serverLineId"
>;

/** Server line ids the user removed from the draft (still on the quotation until deleted). */
export function quotationRemovedServerLineIds(
  previousItems: readonly QuotationItemModel[],
  formLines: readonly LineWithOptionalServerId[]
): string[] {
  const kept = new Set(
    formLines
      .map((line) => line.serverLineId?.trim() ?? "")
      .filter((id) => id.length > 0)
  );

  return previousItems
    .map((item) => item.id)
    .filter((id) => !kept.has(id));
}

export function quotationPersistedLineHasTempItem(
  items: readonly QuotationItemModel[]
): boolean {
  return items.some((item) => Boolean(item.tempItemId?.trim()));
}