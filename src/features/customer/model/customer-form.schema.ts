import { z } from "zod";

import {
  customerGstTypeSchema,
  customerStatusSchema,
} from "@/features/customer/model/customer.types";
import { refineGstPartyForm } from "@/lib/forms/gst-party-form-validation";
import { refinePanWhenPresent } from "@/lib/forms/pan-form-validation";
import { DEFAULT_COUNTRY } from "@/lib/geo/india";

const customerFormFieldsSchema = z.object({
  name: z.string().trim().min(1, "Customer name is required").max(200),
  phone: z
    .string()
    .trim()
    .length(10, "Mobile number must be 10 digits")
    .regex(/^\d{10}$/, "Mobile number must be 10 digits"),
  email: z.string().trim().max(200).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  gstin: z.string().trim().max(15).optional().or(z.literal("")),
  state: z.string().trim().max(100).optional().or(z.literal("")),
  pincode: z.string().trim().max(20).optional().or(z.literal("")),
  country: z.string().trim().max(100).optional().or(z.literal("")),
  gstType: customerGstTypeSchema.optional().or(z.literal("")),
  pan: z.string().trim().max(10).optional().or(z.literal("")),
  status: customerStatusSchema.optional(),
  /** Set when creating a customer from a lead; sent as `lead_id` on POST. */
  leadId: z.string().trim().optional().or(z.literal("")),
});

export const customerFormSchema = customerFormFieldsSchema.superRefine(
  (data, ctx) => {
    refineGstPartyForm(data, ctx);
    refinePanWhenPresent(data.pan, ctx);
  }
);

export type CustomerFormValues = z.infer<typeof customerFormSchema>;

export const CUSTOMER_FORM_DEFAULTS: CustomerFormValues = {
  name: "",
  phone: "",
  email: "",
  address: "",
  gstin: "",
  state: "",
  pincode: "",
  country: DEFAULT_COUNTRY,
  gstType: "",
  pan: "",
  status: "active",
  leadId: "",
};