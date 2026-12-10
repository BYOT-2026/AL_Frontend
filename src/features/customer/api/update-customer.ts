import { CUSTOMER_ENDPOINTS } from "@/features/customer/api/endpoints";
import {
  customerResponseDtoSchema,
  customerUpdateRequestSchema,
  normalizeCustomer,
  type Customer,
  type CustomerUpdateRequest,
} from "@/features/customer/model/customer.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function updateCustomerById(
  customerId: string,
  body: CustomerUpdateRequest
): Promise<Customer> {
  const payload = customerUpdateRequestSchema.parse(body);
  const api = createAppApiClient();
  const { data } = await api.patch<unknown>(
    CUSTOMER_ENDPOINTS.byId(customerId),
    payload
  );

  const parsed = customerResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Customer was updated but the response payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeCustomer(parsed.data);
}