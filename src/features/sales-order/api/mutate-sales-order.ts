import type { components } from "@/lib/api-types";
import { SALES_ORDER_API } from "@/features/sales-order/api/endpoints";
import {
  normalizeSalesOrderDetail,
  salesOrderDetailResponseSchema,
  type SalesOrderDetail,
} from "@/features/sales-order/model/sales-order.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

async function parseSalesOrderDetail(
  data: unknown,
  message: string
): Promise<SalesOrderDetail> {
  const parsed = salesOrderDetailResponseSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message,
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return normalizeSalesOrderDetail(parsed.data);
}

export async function createSalesOrder(body: {
  customerId: string | null;
  leadId: string | null;
  mobileNumber: string;
  referredBy: string;
  salesExecutiveId: string;
  backupExecutiveIds: string[];
  isPosSale: boolean;
  lines: Array<{ itemId: string; orderedQty: string; unitPrice: string }>;
}): Promise<SalesOrderDetail> {
  const api = createAppApiClient();
  const request: components["schemas"]["SalesOrderCreateRequest"] = {
    reference: {
      customer_id: body.customerId,
      lead_id: body.leadId,
      mobile_number: body.mobileNumber,
      referred_by:
        body.referredBy.trim() === "" ? null : body.referredBy.trim(),
      sales_executive: body.salesExecutiveId,
      backup_executive:
        body.backupExecutiveIds.length === 0 ? null : body.backupExecutiveIds,
      is_pos_sale: body.isPosSale,
    },
    lines: body.lines.map((line) => ({
      item_id: line.itemId,
      ordered_qty: line.orderedQty,
      unit_price: line.unitPrice,
    })),
  };
  const { data } = await api.post<unknown>(SALES_ORDER_API.list, request);
  return parseSalesOrderDetail(
    data,
    "Sales order create response was unexpected"
  );
}

export async function patchSalesOrder(
  id: string,
  body: components["schemas"]["SalesOrderPatchRequest"]
): Promise<SalesOrderDetail> {
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(SALES_ORDER_API.byId(id), body);
  return parseSalesOrderDetail(
    data,
    "Sales order save response was unexpected"
  );
}

export async function confirmSalesOrder(id: string): Promise<SalesOrderDetail> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(SALES_ORDER_API.confirm(id), {});
  return parseSalesOrderDetail(
    data,
    "Sales order confirm response was unexpected"
  );
}

export async function cancelSalesOrder(
  id: string,
  reason: string
): Promise<SalesOrderDetail> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(SALES_ORDER_API.cancel(id), {
    reason,
  });
  return parseSalesOrderDetail(
    data,
    "Sales order cancel response was unexpected"
  );
}
