import type { QuotationLineFormValues } from "@/features/quotation/model/quotation-form.schema";
import type { QuotationItemModel } from "@/features/quotation/model/quotation.types";

type LineWithOptionalServerId = Pick<
  QuotationLineFormValues,
  "serverLineId"
>;

/** Persisted line ids still on the quotation but no longer in the draft form. */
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
