import { z } from "zod";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";
import type { components } from "@/lib/api-types";
import {
  billingPreviewSchema,
  finalOrderDetailSchema,
  finalOrderListSchema,
  slipDetailSchema,
  slipListSchema,
  type FinalOrderRequest,
  type SlipCreateRequest,
} from "@/features/sales-order/model/sales-fulfillment";
import { SALES_ORDER_API } from "@/features/sales-order/api/endpoints";

function parseResponse<T>(schema: z.ZodType<T>, data: unknown): T {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Sales fulfillment response was unexpected.",
      retryable: false,
      cause: parsed.error.issues,
    });
  }
  return parsed.data;
}

export async function listSalesOrderSlips(id: string, offset = 0) {
  const { data } = await createAppApiClient().get<unknown>(
    SALES_ORDER_API.slips(id),
    {
      query: { limit: 20, offset },
    }
  );
  return parseResponse(slipListSchema, data);
}

export async function getSalesSlip(id: string) {
  const { data } = await createAppApiClient().get<unknown>(
    SALES_ORDER_API.slip(id)
  );
  return parseResponse(slipDetailSchema, data);
}

export async function createSalesOrderSlip(
  id: string,
  body: SlipCreateRequest
) {
  const { data } = await createAppApiClient().post<unknown>(
    SALES_ORDER_API.slips(id),
    body
  );
  return parseResponse(slipDetailSchema, data);
}

export async function previewSalesOrderBill(
  id: string,
  body: FinalOrderRequest
) {
  const { data } = await createAppApiClient().post<unknown>(
    SALES_ORDER_API.previewBill(id),
    body
  );
  return parseResponse(billingPreviewSchema, data);
}

export async function createSalesOrderBill(
  id: string,
  body: FinalOrderRequest
) {
  const { data } = await createAppApiClient().post<unknown>(
    SALES_ORDER_API.createBill(id),
    body
  );
  return parseResponse(finalOrderDetailSchema, data);
}

export async function listFinalOrders(
  query: {
    limit?: number;
    offset?: number;
    status?: "draft" | "submitted";
  } = {}
) {
  const { data } = await createAppApiClient().get<unknown>(
    SALES_ORDER_API.finalOrders,
    {
      query: {
        ...(query.status ? { status: query.status } : {}),
        ...(query.limit !== undefined ? { limit: query.limit } : {}),
        ...(query.offset !== undefined ? { offset: query.offset } : {}),
      },
    }
  );
  return parseResponse(finalOrderListSchema, data);
}

export async function listSalesOrderFinalOrders(id: string, offset = 0) {
  const { data } = await createAppApiClient().get<unknown>(
    SALES_ORDER_API.finalOrders,
    {
      query: { sales_order_id: id, limit: 100, offset },
    }
  );
  return parseResponse(finalOrderListSchema, data);
}

export async function getFinalOrder(id: string) {
  const { data } = await createAppApiClient().get<unknown>(
    SALES_ORDER_API.finalOrder(id)
  );
  return parseResponse(finalOrderDetailSchema, data);
}

export async function mapFinalOrderTally(
  id: string,
  body: components["schemas"]["TallyMappingRequest"]
) {
  const { data } = await createAppApiClient().patch<unknown>(
    SALES_ORDER_API.tally(id),
    body
  );
  return parseResponse(finalOrderDetailSchema, data);
}

export async function submitFinalOrder(id: string) {
  const { data } = await createAppApiClient().post<unknown>(
    SALES_ORDER_API.submitFinalOrder(id),
    {}
  );
  return parseResponse(finalOrderDetailSchema, data);
}
