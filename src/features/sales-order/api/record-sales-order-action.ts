import { z } from "zod";
import { createAppApiClient } from "@/lib/api/client";
import type { components } from "@/lib/api-types";

type Schemas = components["schemas"];

export async function recordSalesPayment(
  referenceId: string,
  body: Schemas["FinancialTransactionCreateRequest"]
) {
  const { data } = await createAppApiClient().post<unknown>(
    `/api/v1/references/${encodeURIComponent(referenceId)}/transactions`,
    body
  );
  const parsed = z.object({ status: z.string() }).safeParse(data);
  return parsed.success ? parsed.data : undefined;
}

export async function recordSalesExpense(
  referenceId: string,
  body: Schemas["SaleExpenseCreateRequest"]
) {
  await createAppApiClient().post<unknown>(
    `/api/v1/references/${encodeURIComponent(referenceId)}/expenses`,
    body
  );
}

export async function recordSalesReturn(
  orderId: string,
  body: Schemas["StockReturnRequest"]
) {
  const { data } = await createAppApiClient().post<unknown>(
    `/api/v1/sales-orders/${encodeURIComponent(orderId)}/returns`,
    body
  );
  return z
    .object({ status: z.enum(["pending_approval", "approved", "rejected"]) })
    .safeParse(data);
}
