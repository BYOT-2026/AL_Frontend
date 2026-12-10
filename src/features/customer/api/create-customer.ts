import { CUSTOMER_ENDPOINTS } from "@/features/customer/api/endpoints";
import {
  customerCreateRequestSchema,
  customerResponseDtoSchema,
  normalizeCustomer,
  type Customer,
  type CustomerCreateRequest,
} from "@/features/customer/model/customer.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function createCustomer(
  body: CustomerCreateRequest
): Promise<Customer> {
  const payload = customerCreateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.post<unknown>(CUSTOMER_ENDPOINTS.create, payload);

  const parsed = customerResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Customer was created but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeCustomer(parsed.data);
}