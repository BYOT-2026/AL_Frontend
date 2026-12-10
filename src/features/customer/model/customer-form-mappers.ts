import type { CustomerFormValues } from "@/features/customer/model/customer-form.schema";
import type {
  Customer,
  CustomerCreateRequest,
  CustomerUpdateRequest,
} from "@/features/customer/model/customer.types";

function emptyToNull(value: string | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed === "" ? null : trimmed;
}

export function customerToFormValues(customer: Customer): CustomerFormValues {
  return {
    name: customer.name,
    phone: customer.phone,
    email: customer.email ?? "",
    address: customer.address,
    gstin: customer.gstin ?? "",
    billingAddress: customer.billingAddress ?? "",
    deliveryAddress: customer.deliveryAddress ?? "",
    status:
      customer.status === "inactive" || customer.status === "active"
        ? customer.status
        : "active",
  };
}

export function toCustomerCreateRequest(
  values: CustomerFormValues
): CustomerCreateRequest {
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: emptyToNull(values.email),
    address: values.address.trim(),
    gstin: emptyToNull(values.gstin),
    billing_address: emptyToNull(values.billingAddress),
    delivery_address: emptyToNull(values.deliveryAddress),
  };
}

export function toCustomerUpdateRequest(
  values: CustomerFormValues
): CustomerUpdateRequest {
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: emptyToNull(values.email),
    address: values.address.trim(),
    gstin: emptyToNull(values.gstin),
    billing_address: emptyToNull(values.billingAddress),
    delivery_address: emptyToNull(values.deliveryAddress),
    status: values.status,
  };
}