import { CUSTOMER_ENDPOINTS } from "@/features/customer/api/endpoints";
import {
  customerResponseDtoSchema,
  normalizeCustomer,
  type Customer,
} from "@/features/customer/model/customer.types";
import { createAppApiClient } from "@/lib/api/client";
import { createApiError } from "@/lib/api/errors";

export async function getCustomerById(customerId: string): Promise<Customer> {
  const api = createAppApiClient();
  const { data } = await api.get<unknown>(CUSTOMER_ENDPOINTS.byId(customerId));

  const parsed = customerResponseDtoSchema.safeParse(data);
  if (!parsed.success) {
    throw createApiError({
      category: "unexpected",
      message: "Customer payload was unexpected",
      retryable: false,
      cause: { data, issues: parsed.error.issues },
    });
  }

  return normalizeCustomer(parsed.data);
}