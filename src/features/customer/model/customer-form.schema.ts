import { z } from "zod";

import { customerStatusSchema } from "@/features/customer/model/customer.types";

export const customerFormSchema = z.object({
  name: z.string().trim().min(1, "Customer name is required").max(200),
  phone: z
    .string()
    .trim()
    .length(10, "Mobile number must be 10 digits")
    .regex(/^\d{10}$/, "Mobile number must be 10 digits"),
  email: z.string().trim().max(200).optional().or(z.literal("")),
  address: z.string().trim().min(1, "Address is required").max(500),
  gstin: z.string().trim().max(15).optional().or(z.literal("")),
  billingAddress: z.string().trim().max(500).optional().or(z.literal("")),
  deliveryAddress: z.string().trim().max(500).optional().or(z.literal("")),
  status: customerStatusSchema.optional(),
});

export type CustomerFormValues = z.infer<typeof customerFormSchema>;

export const CUSTOMER_FORM_DEFAULTS: CustomerFormValues = {
  name: "",
  phone: "",
  email: "",
  address: "",
  gstin: "",
  billingAddress: "",
  deliveryAddress: "",
  status: "active",
};