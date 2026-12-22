import { z } from "zod";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import {
  billingLedgerSchema,
  expenseLedgerSchema,
  quantityLedgerSchema,
} from "@/features/sales-order/model/sales-order-ledgers";

async function listLedger<T>(
  referenceId: string,
  kind: string,
  offset: number,
  schema: z.ZodType<T>
): Promise<T> {
  const { data } = await createAppApiClient().get<unknown>(
    `/api/v1/references/${encodeURIComponent(referenceId)}/ledgers/${kind}`,
    { query: { limit: 20, offset } }
  );
  const parsed = schema.safeParse(data);
  if (!parsed.success)
    throw createApiError({
      category: "unexpected",
      message: "Sales ledger response was unexpected.",
      retryable: false,
      cause: parsed.error.issues,
    });
  return parsed.data;
}

export const listQuantityLedger = (referenceId: string, offset: number) =>
  listLedger(referenceId, "quantity", offset, quantityLedgerSchema);
export const listBillingLedger = (referenceId: string, offset: number) =>
  listLedger(referenceId, "billing", offset, billingLedgerSchema);
export const listExpenseLedger = (referenceId: string, offset: number) =>
  listLedger(referenceId, "expenses", offset, expenseLedgerSchema);
