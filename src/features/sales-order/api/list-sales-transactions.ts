import { z } from "zod";

import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

const salesTransactionSchema = z.object({
  id: z.string(),
  tx_number: z.string(),
  sales_order_id: z.string().nullable(),
  tx_type: z.string(),
  status: z.string(),
  amount: z.string().nullable(),
  tx_date: z.string(),
  reference_note: z.string().nullable(),
  remarks: z.string().nullable(),
  particulars: z.string(),
  stock_return_id: z.string().nullable().optional(),
});

const salesTransactionListSchema = z.object({
  items: z.array(salesTransactionSchema),
});

export type SalesTransaction = z.infer<typeof salesTransactionSchema>;

export async function listSalesTransactions(
  referenceId: string
): Promise<SalesTransaction[]> {
  const { data } = await createAppApiClient().get<unknown>(
    `/api/v1/references/${encodeURIComponent(referenceId)}/transactions`
  );
  const parsed = salesTransactionListSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Sales transactions response was unexpected.",
      retryable: false,
      cause: parsed.error.issues,
    });
  }
  return parsed.data.items;
}

function pendingCreditNoteHasSalesReturn(note: SalesTransaction): boolean {
  if (note.stock_return_id?.trim()) return true;
  return /^sr-/i.test(note.reference_note?.trim() ?? "");
}

export function pendingCreditNotesForOrder(
  items: readonly SalesTransaction[],
  salesOrderId: string
): SalesTransaction[] {
  return items.filter(
    (item) =>
      item.tx_type === "credit_note" &&
      item.status === "pending" &&
      pendingCreditNoteHasSalesReturn(item) &&
      (item.sales_order_id == null || item.sales_order_id === salesOrderId)
  );
}

export function pendingCreditNoteLabel(note: SalesTransaction): string {
  const creditNoteNumber = note.tx_number.trim().toUpperCase();
  const salesReturnNumber = note.reference_note?.trim().toUpperCase() ?? "";
  return salesReturnNumber
    ? `${salesReturnNumber} · ${creditNoteNumber}`
    : creditNoteNumber;
}
