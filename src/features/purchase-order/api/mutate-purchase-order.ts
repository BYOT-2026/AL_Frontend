import { PURCHASE_ORDER_API } from "@/features/purchase-order/api/endpoints";
import {
  purchaseOrderLineToWireBody,
  type PurchaseOrderLineWireFields,
} from "@/features/purchase-order/model/purchase-order-line-wire";
import {
  normalizePurchaseOrderDetail,
  purchaseOrderDetailSchema,
  type PurchaseOrderDetail,
} from "@/features/purchase-order/model/purchase-order.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

async function parseDetail(data: unknown, message: string): Promise<PurchaseOrderDetail> {
  const parsed = purchaseOrderDetailSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message,
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }
  return normalizePurchaseOrderDetail(parsed.data);
}

export async function createPurchaseOrder(body: {
  supplierId: string;
  plant?: string;
  notes?: string | null;
  idempotencyKey?: string | null;
  lines: PurchaseOrderLineWireFields[];
}): Promise<PurchaseOrderDetail> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(PURCHASE_ORDER_API.list, {
    supplier_id: body.supplierId,
    plant: body.plant ?? "",
    notes: body.notes ?? null,
    idempotency_key: body.idempotencyKey ?? null,
    lines: body.lines.map((line) => purchaseOrderLineToWireBody(line)),
  });
  return parseDetail(data, "Purchase order create response was unexpected");
}

export type PatchPurchaseOrderInput = {
  supplierId?: string;
  plant?: string;
  notes?: string | null;
  lines?: Array<
    PurchaseOrderLineWireFields & {
      id?: string;
    }
  >;
};

export async function patchPurchaseOrder(
  id: string,
  body: PatchPurchaseOrderInput
): Promise<PurchaseOrderDetail> {
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(PURCHASE_ORDER_API.byId(id), {
    ...(body.supplierId !== undefined
      ? { supplier_id: body.supplierId }
      : {}),
    ...(body.plant !== undefined ? { plant: body.plant } : {}),
    ...(body.notes !== undefined ? { notes: body.notes } : {}),
    ...(body.lines !== undefined
      ? {
          lines: body.lines.map((line) => ({
            ...(line.id ? { id: line.id } : {}),
            ...purchaseOrderLineToWireBody(line),
          })),
        }
      : {}),
  });
  return parseDetail(data, "Purchase order save response was unexpected");
}

export async function submitPurchaseOrder(id: string): Promise<PurchaseOrderDetail> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(PURCHASE_ORDER_API.submit(id));
  return parseDetail(data, "Purchase order submit response was unexpected");
}

export async function cancelPurchaseOrder(id: string): Promise<PurchaseOrderDetail> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(PURCHASE_ORDER_API.cancel(id));
  return parseDetail(data, "Purchase order cancel response was unexpected");
}

export async function addPurchaseOrderRemark(
  id: string,
  remarks: string
): Promise<PurchaseOrderDetail> {
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(PURCHASE_ORDER_API.remarks(id), {
    remarks,
  });
  return parseDetail(data, "Purchase order remark response was unexpected");
}
